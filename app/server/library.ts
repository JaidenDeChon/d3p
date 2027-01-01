/** The offline library: what is on each shelf, its pages, and search. */
import type { Book, Found } from '../../library-search/search.mjs'
import { hasPage, passagesOf, search } from '../../library-search/search.mjs'
import { libraryTools } from '../../library-search/tools.mjs'
import type { Collection, Graph, LibraryPage, PageCard, PageList, SearchHit, ShelfId, Source } from '../shared/api.ts'
import { inside, readable } from './reader.ts'
import { readShelves, shelfOf } from './shelves.ts'

const PAGES_AT_ONCE = 60
/** Many titles are only other names for a page, so more are read than shown. */
const TITLES_READ = 12
const TITLES_PER_BOOK = 4
const TITLES_SHOWN = 12
const PASSAGES_SHOWN = 8
/** A long article can hold a thousand links, so the graph stops here. */
const GRAPH_PAGES = 24
/** With two steps, the first ring leaves room for the second. */
const INNER_OF_TWO = 7
const RANDOM_TRIES = 20
const PASSAGE_SHOWN = 240
/** A page inside a PDF, as library-search names it. */
const PDF_ROW = /^pdf-(\d+)$/
/** LibreTexts pages are empty shells. Their text sits beside them as JSON, which library-search knows about too. */
const LIBRETEXTS_SHELL = /^index\/page_(\d+)$/

/** Some redirects are tiny pages that only send a browser on. */
const FORWARD = /<meta[^>]+http-equiv="refresh"[^>]+url=['"]?([^'">]+)/i
const FORWARD_BYTES = 2000

const textOf = (html: string) => html.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
/** The file's own count of web pages leaves out redirects. Older files don't have one. */
const pageCount = ({ zim }: Book) => Number(/text\/html[^=]*=(\d+)/.exec(zim.metadataKeys.includes('Counter') ? zim.getMetadata('Counter') : '')?.[1] ?? zim.articleCount)
const plainId = (source: string) => source.replace(/#\d+$/, '')

export class Library {
  /** What the model can call. `seen` holds the passages it already has for the question at hand. */
  readonly seen = new Set<string>()
  readonly tools
  private readonly cited
  private readonly open
  private readonly shelves

  constructor(dirs: string[], sourceList: string) {
    const { tools, cited, library } = libraryTools(dirs, undefined, this.seen)
    this.tools = tools
    this.cited = cited
    this.open = library
    this.shelves = readShelves(sourceList)
  }

  private shelf(book: Book) { return shelfOf(this.shelves, book.id, book.topic) }
  private books(shelf?: ShelfId) { return this.open().filter(b => !shelf || this.shelf(b) === shelf) }
  private book(id: string) { return this.open().find(b => b.id === id) }
  private card(book: Book, path: string, title: string): PageCard {
    return { id: `${book.id}:${path}`, title, collection: book.title, shelf: this.shelf(book), kind: book.kind }
  }
  private find(id: string) {
    const cut = id.indexOf(':')
    const book = this.book(id.slice(0, cut))
    const path = id.slice(cut + 1)
    return book && hasPage(book, path) ? { book, path } : null
  }

  collections(): Collection[] {
    return this.open().map(b => ({ id: b.id, title: b.title, date: b.date, shelf: this.shelf(b), kind: b.kind, pages: pageCount(b) }))
  }

  /** Pages in title order, from a letter or word onward. */
  list(bookId: string, start: string, skip: number): PageList | null {
    const book = this.book(bookId)
    if (!book) return null
    // Titles nearly always start with a capital, and people rarely type one.
    const capital = start.charAt(0).toUpperCase() + start.slice(1)
    const typed = start ? book.zim.findByTitle(start) : book.zim.iterByTitle()
    const range = typed.size ? typed : book.zim.findByTitle(capital)
    const pages: PageCard[] = []
    let at = skip
    for (const entry of range.offset(skip, range.size - skip)) {
      if (pages.length === PAGES_AT_ONCE) return { pages, next: at }
      at++
      if (!entry.isRedirect && !this.forward(book, entry.path)) pages.push(this.card(book, entry.path, entry.title))
    }
    return { pages, next: null }
  }

  /** Any page from a shelf or a collection, for browsing with no aim. */
  surprise(where: { shelf?: ShelfId, book?: string }): PageCard | null {
    const books = where.book ? [this.book(where.book)].filter(b => b !== undefined) : this.books(where.shelf)
    for (let i = 0; books.length && i < RANDOM_TRIES; i++) {
      const book = books[Math.floor(Math.random() * books.length)]
      const item = this.item(book, book.zim.randomEntry.getItem(true).path)
      if (item.mimetype.startsWith('text/html')) return this.card(book, item.path, item.title)
    }
    return null
  }

  /** Pages whose title starts like this. Quick enough to run on every key. */
  titles(query: string, shelf?: ShelfId): PageCard[] {
    const words = query.toLowerCase()
    const found = this.books(shelf).flatMap((book) => {
      const own = new Map<string, PageCard>()
      for (const { path } of book.titles?.suggest(query).getResults(0, TITLES_READ) ?? []) {
        const card = this.linked(book, path)
        if (card) own.set(card.id, card)
      }
      return [...own.values()].slice(0, TITLES_PER_BOOK)
    })
    const closeness = (c: PageCard) => (c.title.toLowerCase() === words ? 0 : c.title.toLowerCase().startsWith(words) ? 1 : 2)
    return found.sort((a, b) => closeness(a) - closeness(b)).slice(0, TITLES_SHOWN)
  }

  /** Passages that say something about this. It reads whole pages, so it is slower. */
  passages(query: string, shelf?: ShelfId): SearchHit[] {
    const topic = shelf === 'books' ? 'literature' : undefined
    return search(this.books(shelf), query, { topic, limit: PASSAGES_SHOWN }).map(p => this.hit(p))
  }
  private hit(p: Found): SearchHit {
    return { ...this.card(p.book, p.path, p.title), heading: p.heading, passage: p.text.slice(0, PASSAGE_SHOWN) }
  }

  page(id: string): LibraryPage | null {
    const at = this.find(id)
    if (!at) return null
    const { book } = at
    if (PDF_ROW.test(at.path)) return this.pdfPage(book, at.path)
    const item = this.item(book, at.path)
    const card = this.card(book, item.path, item.title)
    if (item.mimetype === 'application/pdf') return { ...card, html: '', file: this.fileUrl(book, item.path) }
    if (!item.mimetype.startsWith('text/html')) return null
    return { ...card, html: readable(this.html(book, item.path), item.path, { page: path => this.linked(book, path)?.id ?? null, file: path => (book.zim.hasEntryByPath(path) ? this.fileUrl(book, path) : null) }) }
  }
  private html(book: Book, path: string): string {
    const text = (at: string) => book.zim.getEntryByPath(at).getItem(true).data.toString()
    const shell = LIBRETEXTS_SHELL.exec(path)
    const content = shell && `content/page_content_${shell[1]}.json`
    return content && book.zim.hasEntryByPath(content) ? JSON.parse(text(content)).htmlBody ?? '' : text(path)
  }
  private pdfPage(book: Book, path: string): LibraryPage {
    const { title, passages } = passagesOf(book, path)
    const row = book.pdf!.prepare('select path, page from pages where rowid = ?').get(Number(PDF_ROW.exec(path)![1])) as { path: string, page: number }
    let heading = ''
    const html = passages.map(p => (p.heading === heading ? '' : `<h3>${textOf(heading = p.heading)}</h3>`) + `<p>${textOf(p.text)}</p>`).join('')
    return { ...this.card(book, path, title), html, file: `${this.fileUrl(book, row.path)}#page=${row.page}` }
  }

  private fileUrl(book: Book, path: string) { return `/api/file/${encodeURIComponent(book.id)}/${path.split('/').map(encodeURIComponent).join('/')}` }
  file(bookId: string, path: string) {
    const book = this.book(bookId)
    if (!book?.zim.hasEntryByPath(path)) return null
    const item = book.zim.getEntryByPath(path).getItem(true)
    return { type: item.mimetype, data: item.data.data }
  }

  /** Where a page sends its reader on to, when that is all it does. */
  private forward(book: Book, path: string): string | null {
    const item = book.zim.getEntryByPath(path).getItem(true)
    if (Number(item.size) > FORWARD_BYTES || !item.mimetype.startsWith('text/html')) return null
    const to = FORWARD.exec(item.data.toString())
    return to && inside(to[1], item.path)
  }
  /** The real page at a path, after any redirects. */
  private item(book: Book, path: string) {
    const on = this.forward(book, path)
    return book.zim.getEntryByPath(on && on !== path && book.zim.hasEntryByPath(on) ? on : path).getItem(true)
  }
  private linked(book: Book, path: string): PageCard | null {
    if (!path || !book.zim.hasEntryByPath(path)) return null
    const item = this.item(book, path)
    return item.mimetype.startsWith('text/html') ? this.card(book, item.path, item.title) : null
  }
  /** The pages this one links to, in the order it mentions them. */
  private links(id: string): PageCard[] {
    const at = this.find(id)
    if (!at || PDF_ROW.test(at.path)) return []
    const { path } = this.item(at.book, at.path)
    const found = new Map<string, PageCard>()
    for (const [, href] of this.html(at.book, path).matchAll(/<a\b[^>]*?\shref="([^"#][^"]*)"/g)) {
      const to = inside(href.replaceAll('&amp;', '&'), path)
      const card = to === null ? null : this.linked(at.book, to)
      if (card && card.id !== id) found.set(card.id, card)
    }
    return [...found.values()]
  }

  /** The pages around one page, one or two links out. */
  graph(id: string, steps: 1 | 2): Graph | null {
    const at = this.find(id)
    if (!at || PDF_ROW.test(at.path)) return null
    const item = this.item(at.book, at.path)
    const inner = this.links(id).slice(0, steps === 1 ? GRAPH_PAGES - 1 : INNER_OF_TWO)
    const spots: Graph['spots'] = [{ ...this.card(at.book, item.path, item.title), step: 0 }, ...inner.map(c => ({ ...c, step: 1 as const, parent: id }))]
    const shown = new Set(spots.map(s => s.id))
    const lines: Graph['lines'] = inner.map(c => [id, c.id])
    if (steps === 1) return { spots, lines }
    const each = Math.floor((GRAPH_PAGES - spots.length) / Math.max(1, inner.length))
    for (const near of inner) {
      const links = this.links(near.id)
      for (const other of links.filter(l => l.id !== id && shown.has(l.id))) lines.push([near.id, other.id])
      for (const far of links.filter(l => !shown.has(l.id)).slice(0, each)) {
        shown.add(far.id)
        spots.push({ ...far, step: 2, parent: near.id })
        lines.push([near.id, far.id])
      }
    }
    return { spots, lines }
  }

  /** The passage behind a number the model was given. */
  source(n: number): Source | null {
    const cited = this.cited[n - 1]
    const at = cited && this.find(plainId(cited.source))
    if (!at) return null
    const passage = passagesOf(at.book, at.path).passages[Number(cited.source.split('#').at(-1))]
    return { ...this.card(at.book, at.path, cited.title), n, heading: cited.heading, passage: passage?.text.slice(0, PASSAGE_SHOWN) ?? '' }
  }
}
