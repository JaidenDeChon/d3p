import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { startApp } from './support/app.ts'
import { fromLibrary, startModel } from './support/model.ts'
import type { Heard, Said } from './support/model.ts'
import type { Screens } from './support/screens.ts'
import { SPRING_MS, openScreens, wait } from './support/screens.ts'

const QUESTION = 'How do I make creek water safe to drink?'
const boil = fromLibrary('creek water safe', n => `1. Bring it to a rolling boil for one minute. [${n}]\nWarning: Let it cool. [${n}]\nNext: How do I store it? | Can I use bleach?`)

let say: (heard: Heard) => Said | Promise<Said> = boil
let model: Awaited<ReturnType<typeof startModel>>
let app: Awaited<ReturnType<typeof startApp>>
let s: Screens
before(async () => {
  model = await startModel(heard => say(heard))
  app = await startApp(model.url)
  s = await openScreens(app.url, app.visit)
  await s.until(() => s.page.querySelector('textarea'), 'the ask box')
})
after(() => { s.window.close(); app.close(); model.close() })

/** Everything a person can press glows and sinks. Links in text only sink. Nothing has to be listed here to be checked. */
const INTERACTIVE = 'button, a[href], [role=button], [role=tab], [role=switch], [role=checkbox], [role=option], [role^=menuitem]'
const TEXT_LINK = 'a[href]:not([data-slot], .skip)'
async function everythingAnswersToTouch() {
  const parts = [...s.page.querySelectorAll<HTMLElement>(INTERACTIVE)].filter(el => !el.matches(':disabled, [aria-disabled=true], [data-disabled]') && !el.closest('[inert]'))
  assert(parts.length)
  s.lookOnly(true)
  for (const part of parts) {
    const html = part.outerHTML.slice(0, 160)
    s.mouse(part, 'pointermove')
    const lit = [...part.children].some(c => c.matches('.glow[data-lit]'))
    assert.equal(lit, !part.matches(TEXT_LINK), `glow: ${html}`)
    assert(s.page.querySelectorAll('.glow[data-lit]').length <= 1, 'the glow stays on one part')
    s.mouse(part, 'pointerdown', { buttons: 1 })
    assert(part.hasAttribute('data-pressed') && part.hasAttribute('data-moving'), `sink: ${html}`)
    s.mouse(part, 'pointerup')
  }
  s.page.documentElement.dispatchEvent(new s.window.Event('pointerleave'))
  s.lookOnly(false)
  await wait(SPRING_MS)
  assert(!s.page.querySelector('.glow, [data-pressed]'), 'nothing is left behind')
}
async function checkScreen(skip: string[] = []) {
  await everythingAnswersToTouch()
  assert.equal(await s.check(skip), '')
}

test('opens ready to ask', async () => {
  await s.until(() => s.page.activeElement?.tagName === 'TEXTAREA', 'the cursor in the ask box')
  assert.equal(s.page.querySelectorAll('.starts button').length, 6)
  assert(s.named('First aid'))
  await checkScreen()
})

test('a press sinks into the screen, tips toward the finger, and springs back flat', async () => {
  const start = s.named('Water')!
  const turn = () => Number(/rotateY\((-?[\d.e-]+)rad/.exec(start.style.transform)?.[1] ?? 0)
  const depth = () => -Number(/translateZ\((-?[\d.e-]+)px/.exec(start.style.transform)?.[1] ?? 0)
  const HOLD_MS = 250
  s.mouse(start, 'pointerdown', { buttons: 1, clientX: 2, clientY: 22 })
  await wait(HOLD_MS)
  assert(depth() > 0, 'goes in')
  const left = turn()
  s.mouse(start, 'pointermove', { buttons: 1, clientX: 158, clientY: 22 })
  await wait(HOLD_MS)
  assert(left < 0 && turn() > 0, 'each edge tips its own way')
  s.mouse(start, 'pointerup')
  await wait(SPRING_MS)
  assert.equal(start.style.transform, '')
  assert(!start.querySelector('.glow'))
})

test('a quick start asks its question, and the answer shows its source', async () => {
  await s.press('Water')
  await s.until(() => s.page.querySelector('.replies'), 'the answer')
  assert.match(s.main(), /1Bring it to a rolling boil for one minute\. ?Source 1/)
  assert.match(s.text(s.page.querySelector('.sources')), /1\. Making water safe Reference/)
  assert.match(s.text(s.page.querySelector('.side')), /How do I make creek water safe/)
  assert.equal(s.title(), QUESTION)
  await checkScreen()
})

test('copy, play and keep an answer', async () => {
  await s.press('Copy')
  assert.equal(s.copied[0], '1. Bring it to a rolling boil for one minute.\nWarning: Let it cool.')
  await s.press('Play')
  assert.match(s.said[0], /rolling boil/)
  await s.press('Favorite')
  assert.equal(app.people.me('guest').favorites[0].title, QUESTION)
})

test('a source opens at the words it was cited for', async () => {
  await s.press(s.page.querySelector('.sources button')!)
  await s.until(() => s.page.querySelector('.prose-page'), 'the page')
  assert.equal(s.title(), 'Making water safe')
  assert.match(s.text(s.page.querySelector('.cited')), /rolling boil/)
  assert(s.page.querySelector('.cited[data-scrolled-to]'))
  assert.equal(s.text(s.page.querySelector('.crumbs')), 'LibrarySurvivalMaking water safe')
  await s.press('Favorite')
  await checkScreen()
})

test('links in a page, and back', async () => {
  await s.press('store it')
  await s.until(() => s.title() === 'Water' && s.page.querySelector('.prose-page p'), 'the linked page')
  await s.press('Back')
  await s.until(() => s.title() === 'Making water safe', 'the first page')
  await wait(SPRING_MS)
})

test('the library, a shelf, a collection and its links', async () => {
  await s.press('Library')
  assert.equal(s.page.querySelectorAll('.shelf-card').length, 7)
  assert.match(s.main(), /MedicineMDWiki/)
  assert.match(s.main(), /RepairEmpty/)
  await checkScreen()
  await s.press(s.page.querySelectorAll('.shelf-card')[1])
  assert.equal(s.title(), 'Medicine')
  await checkScreen()
  await s.press('MDWiki')
  await s.until(() => s.page.querySelectorAll('.rows li').length === 4, 'four pages')
  await checkScreen()
  await s.press('B')
  await s.type(s.page.querySelector('main input')!, 'bur')
  await s.until(() => s.page.querySelectorAll('.rows li').length === 1, 'one page')
  await s.press(s.page.querySelector('.rows button')!)
  await s.until(() => s.page.querySelector('.prose-page'), 'the page')
  assert.equal(s.window.ran, undefined)
  await s.press('Links')
  await s.until(() => s.page.querySelectorAll('.web-dot').length === 4, 'the page and three more')
  await checkScreen()
  await s.press('1 step')
  await s.until(() => s.page.querySelectorAll('.web-dot').length === 3, 'two links')
  await s.press('Blister')
  await s.until(() => s.title() === 'Blister', 'the linked page')
})

test('search finds pages as you type, then what they say', async () => {
  await s.press('Search')
  const box = await s.until(() => s.page.querySelector('[role=dialog] input'), 'the search box')
  const dialog = () => s.text(s.page.querySelector('[role=dialog]'))
  assert.match(dialog(), /Favorites.*Chats/)
  await s.type(box, 'press on bleeding')
  await s.until(() => /Inside pages/.test(dialog()), 'passages')
  assert.match(dialog(), /Press on a bleeding wound firmly/)
  assert(s.page.querySelector('[role=option] mark'))
  await checkScreen()
  await s.type(box, 'wound')
  await s.until(() => s.text(s.page.querySelector('[role=option]')).startsWith('Wound'), 'the page by its title')
  s.key(box, 'Enter')
  await s.until(() => s.title() === 'Wound', 'the page')
})

test('when the library has nothing it says so, and marks a guess', async () => {
  say = () => ({ text: 'NOT IN THE LIBRARY' })
  await s.ask('Who won the 1987 pennant?')
  await s.until(() => s.named('Guess anyway'), 'the offer to guess')
  assert.match(s.main(), /Not in the library\./)
  say = () => ({ text: 'I think Minnesota.' })
  await s.press('Guess anyway')
  await s.until(() => /I think Minnesota/.test(s.main()), 'the guess')
  assert.match(s.main(), /A guess, with no source/)
})

test('an answer can be stopped', async () => {
  let release = () => {}
  say = () => new Promise((done) => { release = () => done({ text: 'Too late.' }) })
  await s.ask('Tell me everything')
  await s.press('Stop')
  await s.until(() => /Stopped\./.test(s.main()), 'that it stopped')
  release()
  say = boil
})

test('library only searches instead of asking', async () => {
  await s.pick('Model', 'Library only')
  await s.ask('burn')
  await s.until(() => (s.page.querySelector('[role=dialog] input') as HTMLInputElement | null)?.value === 'burn', 'search')
  await s.press('Close search')
  await s.pick('Model', 'Auto')
})

test('favorites go into folders', async () => {
  await s.press(s.page.querySelectorAll('.side nav a, .side nav button')[2])
  assert.match(s.main(), /Making water safe ?Survival/)
  await s.press('New folder')
  const name = s.page.querySelector('main input')!
  assert.equal(s.page.activeElement, name)
  await s.type(name, 'Water')
  name.closest('form')!.requestSubmit()
  await wait(100)
  await s.pick('Move Making water safe', 'Water')
  await checkScreen()
  assert.deepEqual(app.people.me('guest').favorites.map(f => f.folder), ['', 'Water'])
})

test('themes, text size and the simple look', async () => {
  const root = s.page.documentElement
  for (const [name, id] of [['Sepia', 'sepia'], ['OLED', 'oled'], ['High contrast dark', 'contrast-dark'], ['Light', 'light']]) {
    await s.pick('Theme', name)
    assert.equal(root.dataset.theme, id)
  }
  await s.pick('Theme', 'Glass off')
  assert.equal(root.dataset.finish, 'simple')
  await s.pick('Text size', '150%')
  assert.equal(root.style.fontSize, '150%')
  await s.pick('Text size', '100%')
})

test('a locked person needs their PIN', async () => {
  const cells = () => [...s.page.querySelectorAll<HTMLInputElement>('[role=dialog] input:not([aria-hidden=true])')].filter(i => i.type !== 'hidden' && i.placeholder !== 'Name')
  const enter = async (pin: string) => { for (const [i, digit] of [...pin].entries()) { cells()[i].focus(); await s.type(cells()[i], digit) } }
  const person = () => s.page.querySelector('.side button')!.getAttribute('aria-label')

  await s.pick('Profile', 'Add a person')
  await s.type(await s.until(() => s.page.querySelector('input[placeholder=Name]'), 'the name box'), 'Sam')
  await s.press(s.page.querySelector('[role=switch]')!)
  await s.until(() => cells().length === 4, 'the PIN boxes')
  await checkScreen()
  await enter('1234')
  s.page.querySelector<HTMLFormElement>('[role=dialog] form')!.requestSubmit()
  await s.until(() => person() === 'Profile: Sam', 'Sam')
  assert.doesNotMatch(s.text(s.page.querySelector('.side')), /creek/)

  await wait(SPRING_MS)
  await s.pick('Profile', 'Guest')
  await s.until(() => person() === 'Profile: Guest', 'Guest')
  await s.pick('Profile', 'Sam')
  await s.until(() => cells().length === 4, 'the PIN boxes')
  await enter('9999')
  await s.until(() => /Wrong PIN/.test(s.text(s.page.querySelector('[role=dialog]'))), 'that it was wrong')
  await enter('1234')
  await s.until(() => person() === 'Profile: Sam', 'Sam again')
})

test('a small screen hides the sidebar and lists the links', async () => {
  const NARROW_PX = 700
  const small = await openScreens(app.url, app.visit, NARROW_PX)
  await small.until(() => small.page.querySelector('textarea'), 'the ask box')
  assert(small.page.querySelector('.shell.closed'))
  await small.press('Sidebar')
  await small.press(await small.until(() => small.page.querySelector('.away'), 'the page behind the sidebar'))
  await small.until(() => !small.page.querySelector('.away'), 'the sidebar put away')
  await small.press('Search')
  const box = await small.until(() => small.page.querySelector('[role=dialog] input'), 'the search box')
  await small.type(box, 'burn')
  await small.until(() => small.text(small.page.querySelector('[role=option]')).startsWith('Burn'), 'the page')
  small.key(box, 'Enter')
  await small.press('Links')
  await small.until(() => small.page.querySelectorAll('main .rows li').length === 3, 'the links as a list')
  assert.equal(await small.check(), '')
  assert.deepEqual(small.problems, [])
  small.window.close()
})

test('nothing was fetched from anywhere else, and nothing went wrong on the way', () => {
  assert.deepEqual(s.outside, [])
  assert.deepEqual([...new Set(s.problems)], [])
})
