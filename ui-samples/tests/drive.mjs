// Presses every part of one built sample in jsdom, and runs axe on it.
// Usage, after a build: node tests/drive.mjs own
// WIDTH sets the window width. PLATFORM=MacIntel checks the Command key label.
import fs from 'node:fs'
import { JSDOM, VirtualConsole } from 'jsdom'

/** Waits, long enough for: a state change, a filtered list, an overlay opening or closing, a scripted answer. */
const STATE_MS = 60
const FILTER_MS = 300
const OVERLAY_MS = 500
const ANSWER_MS = 8000
const POLL_MS = 20
const SPEECH_START_MS = 5
const DEFAULT_WIDTH = 1280
/** jsdom has no layout, so the scroller gets this height and the test looks for it. */
const FAKE_SCROLL_HEIGHT = 1234
const QUICK_REPLIES = 3
const QUICK_STARTS = 6
const MAX_MESSAGE = 300
const MAX_SNIPPET = 160

const name = process.argv[2]
const html = fs.readFileSync(`dist/${name}/${name}.html`, 'utf8')
const code = [...html.matchAll(/<script type="module"[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n')
const bare = html.replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '')
const problems = []
const vc = new VirtualConsole()
vc.on('error', (...a) => problems.push(`console.error ${String(a[0]).slice(0, MAX_MESSAGE)}`))
vc.on('warn', (...a) => problems.push(`console.warn ${String(a[0]).slice(0, MAX_MESSAGE)}`))
vc.on('jsdomError', e => {
  if (!/Could not parse CSS|Not implemented/.test(e.message))
    problems.push(`page error ${e.message.slice(0, MAX_MESSAGE)}`)
})
const dom = new JSDOM(bare, {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'https://sample.test/',
  virtualConsole: vc,
})
const { window: w } = dom
const d = w.document
const wide = Number(process.env.WIDTH ?? DEFAULT_WIDTH)
Object.defineProperty(w, 'innerWidth', { value: wide, configurable: true })
w.matchMedia = q => ({
  matches: false,
  media: q,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
})
w.CSS = { supports: () => true, escape: s => s.replace(/[^\w-]/g, c => `\\${c}`) }
for (const k of ['ResizeObserver', 'IntersectionObserver'])
  w[k] = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
const scrolls = []
Object.defineProperty(w.Element.prototype, 'scrollHeight', {
  get() {
    return FAKE_SCROLL_HEIGHT
  },
})
w.Element.prototype.scrollTo = o => scrolls.push(o?.top)
Object.defineProperty(w.navigator, 'platform', { value: process.env.PLATFORM ?? 'Linux x86_64' })
w.Element.prototype.scrollIntoView = () => {}
w.Element.prototype.hasPointerCapture = () => false
w.PointerEvent ??= w.MouseEvent
const asked = []
w.fetch = u => {
  asked.push(String(u))
  return Promise.reject(new Error('offline'))
}
const xo = w.XMLHttpRequest.prototype.open
w.XMLHttpRequest.prototype.open = function (...a) {
  asked.push(a[1])
  return xo.apply(this, a)
}
let clip = ''
Object.defineProperty(w.navigator, 'clipboard', {
  value: {
    writeText: async t => {
      clip = t
    },
  },
})
let said = []
let cancels = 0
w.SpeechSynthesisUtterance = class {
  constructor(t) {
    this.text = t
  }
}
w.speechSynthesis = {
  getVoices: () => [{ localService: true, lang: 'en-US', name: 'Local' }],
  speak(u) {
    said.push(u)
    setTimeout(() => u.onstart?.(), SPEECH_START_MS)
  },
  cancel() {
    cancels++
  },
}
if (!w.HTMLDialogElement.prototype.showModal) {
  let from
  w.HTMLDialogElement.prototype.showModal = function () {
    from = d.activeElement
    this.setAttribute('open', '')
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
    from?.focus()
    this.dispatchEvent(new w.Event('close'))
  }
  w.addEventListener('keydown', e => {
    const o = d.querySelector('dialog[open]')
    if (e.key === 'Escape' && o) o.close()
  })
}
w.eval(`(()=>{${code.replaceAll('import.meta', '({url:"https://sample.test/"})')}\n})()`)
const wait = ms => new Promise(r => setTimeout(r, ms))
const until = async (f, ms = ANSWER_MS) => {
  const t = Date.now()
  while (Date.now() - t < ms) {
    const v = f()
    if (v) return v
    await wait(POLL_MS)
  }
  return null
}
let bad = 0
const ok = (what, v, more = '') => {
  if (!v) bad++
  console.log(`${v ? 'pass' : 'FAIL'}  ${what}${v ? '' : `  ${more}`}`)
}
const text = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim()
const button = (t, root = d) =>
  [...root.querySelectorAll('button,[role=button]')].find(b => text(b) === t || b.getAttribute('aria-label') === t)
const key = (el, k, o = {}) =>
  el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true, ...o }))
const type = (el, v) => {
  Object.getOwnPropertyDescriptor(
    el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype,
    'value',
  ).set.call(el, v)
  el.dispatchEvent(new w.Event('input', { bubbles: true }))
}
const axeSource = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
w.eval(axeSource)
const axe = async where => {
  const r = await w.axe.run(d, { rules: { 'color-contrast': { enabled: false } } })
  ok(
    `accessibility scan, ${where}: ${r.passes.length} rules pass`,
    !r.violations.length,
    r.violations
      .map(
        v =>
          `\n      ${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes
            .slice(0, 2)
            .map(n => n.html.slice(0, MAX_SNIPPET))
            .join(' | ')}`,
      )
      .join(''),
  )
}

await wait(FILTER_MS)
ok(
  'opens mid-chat with an answer and its source',
  /Boil it for 1 minute/.test(text(d.body)) && button('Source 1. Making water safe'),
)
ok('starts scrolled to the newest answer', scrolls[0] === FAKE_SCROLL_HEIGHT)
ok('shortcut label', text(d.querySelector('.top')).includes(process.env.PLATFORM === 'MacIntel' ? '⌘ K' : 'Ctrl K'))
ok('three quick replies', d.querySelectorAll('.replies button').length === QUICK_REPLIES)
await axe('chat')
button('How long will it keep?')?.click()
await wait(STATE_MS)
ok('source shows while it is still looking', button('Source 1. Storing water') && d.querySelector('.dots'))
await until(() => text(d.body).includes('away from fuel.') && button('Which containers are safe?'))
ok('quick reply is asked and answered', text(d.body).includes('Replace stored tap water every 6 months.'))
ok('quick replies only under the newest answer', d.querySelectorAll('.replies').length === 1)
ok('finished answer is spoken to screen readers', /Answer: Replace stored/.test(text(d.querySelector('[role=status]'))))
const last = [...d.querySelectorAll('.turn')].at(-1)
button('Copy', last)?.click()
await wait(STATE_MS)
ok('copy', clip.startsWith('Replace stored tap water') && button('Copied', last), clip)
button('Play', last)?.click()
await wait(STATE_MS)
ok('play reads it aloud', said[0]?.text.startsWith('Replace stored') && button('Stop', last))
const before = cancels
button('Stop', last)?.click()
await wait(STATE_MS)
ok('stop', cancels > before && button('Play', last))
button('Play', last)?.click()
await wait(STATE_MS)
said.at(-1).onerror?.()
await wait(STATE_MS)
ok('says so when there is no voice', /no voice/.test(text(last)))
button('Favorite', last)?.click()
await wait(STATE_MS)
ok('favorite shows in the sidebar', /How long will it keep\?/.test(text(d.querySelector('.side'))))

const opener = [...d.querySelectorAll('.top button')].at(-1)
opener.focus()
key(opener, 'k', { ctrlKey: true })
await wait(OVERLAY_MS)
const field = await until(() => [...d.querySelectorAll('[role=dialog] input, dialog[open] input')][0])
ok(
  'Ctrl K opens search with the cursor in it',
  field && d.activeElement === field,
  d.activeElement?.outerHTML.slice(0, MAX_SNIPPET),
)
await axe('search')
const opts = () => [...d.querySelectorAll('[role=option]')].map(text)
const lit = () =>
  text(
    d.querySelector(
      '[role=option][data-highlighted], [role=option][aria-selected=true]:not([data-highlighted=undefined])',
    ) ?? null,
  )
const all = opts().length
type(field, 'boil')
await wait(FILTER_MS)
ok(
  'typing narrows it',
  opts().length > 0 && opts().length < all && opts().some(o => o.startsWith('Making water safe')),
  JSON.stringify(opts()),
)
ok(
  'matches are marked',
  [...d.querySelectorAll('[role=option] mark')].some(m => /boil/i.test(m.textContent)),
)
type(field, 'watre')
await wait(FILTER_MS)
ok(
  'a typo still finds it',
  opts().some(o => /water/i.test(o) && !o.startsWith('Ask')),
  JSON.stringify(opts()),
)
type(field, 'water')
await wait(FILTER_MS)
ok('the most useful page comes first', opts()[0].startsWith('Making water safe'), JSON.stringify(opts()))
const chip = [...d.querySelectorAll('[aria-label=Shelves] button')].find(b => /^Encyclopedia/.test(text(b)))
chip?.click()
await wait(FILTER_MS)
ok(
  'shelf narrows it',
  opts().length > 0 &&
    opts()
      .filter(o => !o.startsWith('Ask'))
      .every(o => /Encyclopedia/.test(o)),
  JSON.stringify(opts()),
)
;[...d.querySelectorAll('[aria-label=Shelves] button')][0].click()
await wait(FILTER_MS)
field.focus()
type(field, 'burn')
await wait(FILTER_MS)
const first = lit()
key(field, 'ArrowDown')
await wait(FILTER_MS)
const second = lit()
ok('arrow keys move through results', first && second && first !== second, `${first} -> ${second}`)
key(field, 'ArrowUp')
await wait(FILTER_MS)
key(field, 'Enter')
await wait(OVERLAY_MS)
ok(
  'Enter opens the page',
  /cool running water/.test(text(d.querySelector('article'))),
  text(d.querySelector('main')).slice(0, MAX_SNIPPET),
)
const shut = () => !d.querySelector('dialog[open]') && !d.querySelector('[role=dialog]:not([data-state=closed])') // Reka keeps it until an animation ends, which jsdom never reports
ok('search closes', shut())
await axe('page')
opener.focus()
key(opener, 'k', { ctrlKey: true })
await wait(OVERLAY_MS)
key(d.activeElement, 'Escape')
await wait(OVERLAY_MS)
ok('Escape closes search', shut())
ok('focus goes back where it was', d.activeElement === opener, d.activeElement?.outerHTML.slice(0, MAX_SNIPPET))
button('New chat')?.click()
await wait(FILTER_MS)
ok('home has the ask box and six quick starts', d.querySelectorAll('.starts button').length === QUICK_STARTS)
await axe('home')
button('First aid')?.click()
await until(() => button('How do I clean it?'))
ok('first aid', /Press firmly/.test(text(d.body)) && button('How do I treat a burn?'))
const ask = d.querySelector('.dock input, .dock textarea')
type(ask, 'my faucet is dripping')
await wait(STATE_MS)
const form = ask.closest('form')
form.requestSubmit
  ? form.requestSubmit()
  : form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }))
await until(() => /worn washer/.test(text(d.body)))
ok('typed question is understood', /worn washer/.test(text(d.body)))
const nameless = [...d.querySelectorAll('button,a[href],input,select,textarea')].filter(
  e => !text(e) && !e.getAttribute('aria-label') && !e.closest('[aria-hidden=true]'),
)
ok('every control has a name', !nameless.length, nameless.map(e => e.outerHTML.slice(0, MAX_SNIPPET)).join('\n'))
ok('asks the internet for nothing', !asked.length, asked.join(', '))
ok('no errors on the page', !problems.length, [...new Set(problems)].slice(0, 6).join('\n      '))
console.log(`${name}: ${bad ? `${bad} failed` : 'all passed'}`)
process.exit(bad ? 1 : 0)
