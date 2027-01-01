/** Opens the built app in jsdom, a browser without a screen, and presses things the way a person would. */
import axe from 'axe-core'
import { JSDOM, VirtualConsole } from 'jsdom'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const LOOK_AGAIN_MS = 20
const PATIENCE_MS = 5000
const SETTLE_MS = 120
/** Long enough for a pressed part to spring all the way back. */
export const SPRING_MS = 900
/** jsdom lays nothing out, so everything it can't do is a stand-in. */
const SIZE = { left: 0, top: 0, width: 160, height: 44, right: 160, bottom: 44, x: 0, y: 0 }

export const wait = (ms: number) => new Promise(done => setTimeout(done, ms))

let code: Promise<string> | undefined
async function bundle() {
  const dir = mkdtempSync(join(tmpdir(), 'ddp-screens-'))
  await build({ root: ROOT, logLevel: 'error', build: { outDir: dir, emptyOutDir: true, minify: false, rolldownOptions: { output: { format: 'iife', codeSplitting: false } } } })
  const assets = join(dir, 'assets')
  const built = readFileSync(join(assets, readdirSync(assets).find(f => f.endsWith('.js'))!), 'utf8')
  rmSync(dir, { recursive: true })
  return built
}

export async function openScreens(url: string, visit: (path: string, init?: RequestInit) => Promise<Response>, width = 1280) {
  const problems: string[] = []
  const quiet = new VirtualConsole()
  for (const kind of ['error', 'warn'] as const) quiet.on(kind, (...said: unknown[]) => problems.push(String(said[0]).slice(0, 300)))
  quiet.on('jsdomError', (e: Error) => { if (!/Not implemented/.test(e.message)) problems.push(e.message.slice(0, 300)) })
  const { window } = new JSDOM('<!doctype html><html lang="en"><head><title>ddp</title></head><body><div id="app"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url, virtualConsole: quiet })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any
  const page = w.document as Document
  const said: string[] = []
  const copied: string[] = []
  const outside: string[] = []

  Object.defineProperty(w, 'innerWidth', { value: width })
  Object.assign(w, {
    matchMedia: (media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} }),
    CSS: { supports: () => true, escape: (s: string) => s.replace(/[^\w-]/g, c => `\\${c}`) },
    PointerEvent: w.MouseEvent, AbortController, AbortSignal, TextDecoderStream,
    SpeechSynthesisUtterance: class { text: string; constructor(text: string) { this.text = text } },
    speechSynthesis: { getVoices: () => [], speak: (u: { text: string, onstart?: () => void }) => { said.push(u.text); u.onstart?.() }, cancel() {} },
    fetch: (to: string, init?: RequestInit) => {
      if (!String(to).startsWith('/api/')) outside.push(String(to))
      return visit(to, init)
    },
  })
  for (const watcher of ['ResizeObserver', 'IntersectionObserver']) w[watcher] = class { observe() {} unobserve() {} disconnect() {} }
  Object.assign(w.Element.prototype, { scrollTo() {}, scrollIntoView() { (this as unknown as Element).setAttribute('data-scrolled-to', '') }, hasPointerCapture: () => false, getBoundingClientRect: () => SIZE })
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async (text: string) => { copied.push(text) } } })
  // jsdom never runs animations, and their end is what takes a closed menu or dialog away.
  const finishAnimations = () => {
    for (const el of page.querySelectorAll('[data-state=closed]')) {
      for (const animationName of ['scale-out', 'fade-out']) el.dispatchEvent(Object.assign(new w.Event('animationend'), { animationName }))
    }
  }
  w.eval(await (code ??= bundle()))
  w.eval(axe.source)
  let onlyLooking = false
  // The app's own press listener comes first, so a part still moves while nothing else hears of it.
  for (const type of ['pointerdown', 'pointerup']) w.addEventListener(type, (e: Event) => { if (onlyLooking) e.stopImmediatePropagation() }, true)

  const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim()
  async function until<T>(look: () => T, what: string): Promise<NonNullable<T>> {
    for (let waited = 0; waited < PATIENCE_MS; waited += LOOK_AGAIN_MS) {
      const seen = look()
      if (seen) return seen as NonNullable<T>
      await wait(LOOK_AGAIN_MS)
    }
    throw new Error(`Never saw ${what}. The page says: ${text(page.body).slice(0, 600)}`)
  }
  /** Finds something to press by its whole name, or else by how its words start or end. */
  function named(name: string) {
    const parts = [...page.querySelectorAll<HTMLElement>('button, a[href], [role=button], [role^=menuitem], [role=option]')].filter(el => !el.closest('[inert]'))
    return parts.find(el => el.getAttribute('aria-label') === name || text(el) === name) ?? parts.find(el => text(el).startsWith(name) || text(el).endsWith(name))
  }
  const mouse = (el: Element, type: string, more: object = {}) => el.dispatchEvent(new w.MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: 5, clientY: 5, ...more }))

  async function press(what: string | Element) {
    const el = typeof what === 'string' ? await until(() => named(what), `"${what}"`) : what as HTMLElement
    mouse(el, 'pointerdown', { buttons: 1 })
    mouse(el, 'pointerup')
    ;(el as HTMLElement).click()
    await wait(SETTLE_MS)
    finishAnimations()
    await wait(LOOK_AGAIN_MS)
  }
  /** Opens a menu by its button's name, then picks from it. */
  async function pick(menu: string, choice: string) {
    const button = await until(() => [...page.querySelectorAll<HTMLElement>('button')].find(b => b.getAttribute('aria-label')?.startsWith(menu)), `the ${menu} menu`)
    button.focus()
    key(button, 'Enter')
    await until(() => page.querySelector('[role=menu]'), `the open ${menu} menu`)
    await press(await until(() => [...page.querySelectorAll('[role^=menuitem]')].find(i => text(i).includes(choice)), `"${choice}" in the ${menu} menu`))
  }
  const key = (el: Element, name: string, more: object = {}) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: name, code: name, bubbles: true, cancelable: true, ...more }))
  async function type(el: Element, value: string) {
    const kind = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement : w.HTMLInputElement
    Object.getOwnPropertyDescriptor(kind.prototype, 'value')!.set!.call(el, value)
    el.dispatchEvent(new w.Event('input', { bubbles: true }))
    await wait(LOOK_AGAIN_MS)
  }
  async function ask(question: string) {
    const box = page.querySelector('textarea')!
    await type(box, question)
    box.closest('form')!.requestSubmit()
  }
  /** What axe finds wrong. Colors need a real browser. */
  async function check(skip: string[] = []) {
    const { violations } = await w.axe.run(page, { rules: Object.fromEntries(['color-contrast', ...skip].map(rule => [rule, { enabled: false }])) })
    return violations.map((v: axe.Result) => `${v.id}: ${v.nodes[0].html.slice(0, 200)}`).join('\n')
  }
  /** While on, presses move a part but do nothing. */
  const lookOnly = (on: boolean) => { onlyLooking = on }
  const main = () => text(page.querySelector('main'))
  const title = () => text(page.querySelector('h1'))
  return { window: w, page, problems, outside, said, copied, text, until, named, mouse, press, pick, key, type, ask, check, lookOnly, main, title }
}
export type Screens = Awaited<ReturnType<typeof openScreens>>
