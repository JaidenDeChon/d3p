import type { Page, ShelfId } from './library'
import { CHATS, PAGES, SHELVES, answer, shelf } from './library'

export interface Piece { text: string, hit: boolean }
export interface Result {
  key: string
  kind: 'page' | 'chat' | 'ask'
  id: string
  title: string
  pieces: Piece[]
  note: string
  icon: string
  /** The line that matched, or the first line. */
  passage: Piece[]
  score: number
}
export interface Group { id: string, label: string, results: Result[] }
export type Scope = 'all' | ShelfId

const SCORE = { titleWord: 70, titleInside: 45, bodyWord: 25, nearMiss: 15 } as const
/** Added to a page that matched: urgent help first, then practical shelves ahead of background reading. */
const URGENT_BONUS = 40
const SHELF_BONUS: Record<ShelfId, number> = { survival: 12, medicine: 12, repair: 8, lessons: 4, encyclopedia: 2, books: 0 }
const MIN_NEAR_MISS_LENGTH = 4
const MAX_PAGES = 7

const wordsOf = (text: string) => text.toLowerCase().split(/[^a-z0-9%]+/).filter(Boolean)

/** One letter wrong, missing, extra or swapped still finds the page. */
export function nearly(a: string, b: string): boolean {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const restA = a.slice(i)
  const restB = b.slice(i)
  return restA.slice(1) === restB.slice(1)
    || restA.slice(1) === restB
    || restA === restB.slice(1)
    || (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
}

function scoreWord(word: string, title: string, body: string): number {
  const lower = title.toLowerCase()
  const titleWords = wordsOf(title)
  if (titleWords.some(w => w.startsWith(word))) return SCORE.titleWord
  if (lower.includes(word)) return SCORE.titleInside
  if (wordsOf(body).some(w => w.startsWith(word))) return SCORE.bodyWord
  if (word.length >= MIN_NEAR_MISS_LENGTH && titleWords.some(w => nearly(word, w.slice(0, Math.max(word.length, w.length))))) return SCORE.nearMiss
  return 0
}

/** Every word has to match somewhere, so more words always narrow the list. */
function score(query: string, title: string, body: string): number {
  const words = wordsOf(query)
  if (!words.length) return 1
  const scores = words.map(w => scoreWord(w, title, body))
  return scores.includes(0) ? 0 : scores.reduce((sum, s) => sum + s, 0)
}

export function split(text: string, query: string): Piece[] {
  const words = wordsOf(query)
  if (!words.length) return [{ text, hit: false }]
  const safe = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const parts = text.split(new RegExp(`\\b(${safe.join('|')})`, 'gi'))
  return parts.map((part, i) => ({ text: part, hit: i % 2 === 1 })).filter(p => p.text)
}

function passageFor(body: string[], query: string): Piece[] {
  const words = wordsOf(query)
  const line = body.find(b => words.some(w => wordsOf(b).some(x => x.startsWith(w)))) ?? body[0]
  return split(line, query)
}

function pageScore(p: Page, query: string): number {
  const match = score(query, p.title, p.body.join(' '))
  return match && match + (p.urgent ? URGENT_BONUS : 0) + SHELF_BONUS[p.shelf]
}

function pages(query: string): Result[] {
  return PAGES.map(p => ({
    key: `page:${p.id}`, kind: 'page' as const, id: p.id, title: p.title, pieces: split(p.title, query),
    note: shelf(p.shelf).name, icon: shelf(p.shelf).icon, passage: passageFor(p.body, query), score: pageScore(p, query),
  })).filter(r => r.score > 0).sort((a, b) => b.score - a.score)
}

export function counts(query: string): Record<Scope, number> {
  const found = pages(query)
  const tally = Object.fromEntries(SHELVES.map(s => [s.id, found.filter(r => r.note === s.name).length])) as Record<ShelfId, number>
  return { all: found.length, ...tally }
}

export function search(query: string, scope: Scope): Group[] {
  const trimmed = query.trim()
  const found = pages(trimmed).filter(r => scope === 'all' || r.note === shelf(scope).name).slice(0, MAX_PAGES)
  const chats: Result[] = scope !== 'all' ? [] : CHATS.map((c) => {
    const lines = c.answers.map(id => answer(id).question)
    return { key: `chat:${c.id}`, kind: 'chat' as const, id: c.id, title: c.title, pieces: split(c.title, trimmed), note: '', icon: 'message-circle',
      passage: split(lines[0], trimmed), score: score(trimmed, c.title, lines.join(' ')) }
  }).filter(r => r.score > 0)
  const ask: Result[] = trimmed
    ? [{ key: 'ask', kind: 'ask', id: trimmed, title: `Ask “${trimmed}”`, pieces: [{ text: `Ask “${trimmed}”`, hit: false }], note: '', icon: 'arrow-up', passage: [], score: 0 }]
    : []
  return [
    { id: 'pages', label: 'Pages', results: found },
    { id: 'chats', label: 'Chats', results: chats },
    { id: 'ask', label: 'Ask', results: ask },
  ].filter(g => g.results.length)
}
