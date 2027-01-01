/** Turns a page from a library file into plain, safe HTML that the app can show in its own style. */
import * as cheerio from 'cheerio'

/** Scripts, page furniture, and boxes that only make sense on the original website. */
const DROP = 'script,style,link,meta,noscript,template,iframe,object,embed,form,input,button,select,textarea,svg,audio,video,nav,header,footer,sup.reference,.mw-ref,.reflist,.references,.navbox,.navbar,.hatnote,.mw-editsection,.metadata,.sistersitebox,.toc,#toc,.noprint,.Z3988'
const KEPT = new Set(['alt', 'colspan', 'rowspan', 'scope', 'dir', 'lang', 'start'])
/** Formulas keep their own attributes, apart from anything that could run or load something. */
const RISKY = /^on|href|src|style/i
const HOLDS_NOTHING = new Set(['div', 'span', 'p', 'a', 'main', 'section', 'article', 'aside', 'ul', 'ol', 'li', 'dl', 'table', 'tbody', 'thead', 'tr', 'figure', 'figcaption', 'h2', 'h3', 'h4', 'b', 'i'])
const HOST = 'http://page.invalid/'

export interface Lookup {
  /** The id of the page a path leads to, if it is a page. */
  page(path: string): string | null
  /** The address of a picture or other file, if it exists. */
  file(path: string): string | null
}

/** The path a link leads to inside the same library file, or null when it leads outside. */
export function inside(href: string, from: string): string | null {
  const base = HOST + from.split('/').map(encodeURIComponent).join('/')
  if (!URL.canParse(href, base)) return null
  const url = new URL(href, base)
  if (url.origin !== new URL(HOST).origin) return null
  try { return decodeURIComponent(url.pathname.slice(1)) + (url.search ? decodeURIComponent(url.search) : '') }
  catch { return null }
}

export function readable(html: string, from: string, look: Lookup): string {
  const $ = cheerio.load(html)
  $(DROP).remove()
  $('h1').first().remove()
  $('a').each((_, el) => {
    const href = $(el).attr('href') ?? ''
    const path = href.startsWith('#') ? null : inside(href, from)
    const page = path !== null && look.page(path)
    const file = path !== null && !page && look.file(path)
    if (page) $(el).attr({ 'href': '#content', 'data-page': page })
    else if (file) $(el).attr({ href: file, target: '_blank' })
    // It leads to the internet or to this same page, so only its words stay.
    else $(el).replaceWith($(el).contents())
  })
  $('img').each((_, el) => {
    const path = inside($(el).attr('src') ?? '', from)
    const file = path !== null && look.file(path)
    if (file) $(el).attr({ src: file, loading: 'lazy' })
    else $(el).remove()
  })
  $('body *').each((_, el) => {
    const math = $(el).closest('math').length > 0
    for (const name of Object.keys(el.attribs)) {
      const ours = (el.name === 'a' && ['href', 'data-page', 'target'].includes(name)) || (el.name === 'img' && ['src', 'loading'].includes(name))
      if (!ours && !KEPT.has(name) && !(math && !RISKY.test(name))) $(el).removeAttr(name)
    }
  })
  // Inside out, so a box that held only dropped things goes too.
  for (const el of $('body *').toArray().reverse()) {
    if (HOLDS_NOTHING.has(el.name) && !$(el).text().trim() && !$(el).find('img,math').length) $(el).remove()
  }
  $('table').wrap('<div class="wide-table" tabindex="0" role="group" aria-label="Table"></div>')
  return ($('body').html() ?? '').trim()
}
