// Opens one screen of the sample by pressing what a person would press. The screen's name comes from ?screen=.
const LOOK_AGAIN_MS = 30
const PATIENCE_MS = 10_000
/** Long enough for a held button to settle where it was pushed. */
const HOLD_MS = 700
/** How far in from a button's left edge the finger lands. */
const NEAR_EDGE_PX = 6

const wait = ms => new Promise(done => setTimeout(done, ms))
const text = el => el.textContent.replace(/\s+/g, ' ').trim()
const all = selector => [...document.querySelectorAll(selector)].filter(el => !el.closest('[inert]') && el.getClientRects().length)
async function see(look, what) {
  for (let waited = 0; waited < PATIENCE_MS; waited += LOOK_AGAIN_MS) {
    const found = look()
    if (found) return found
    await wait(LOOK_AGAIN_MS)
  }
  throw new Error(`The sample never saw ${what}`)
}
const named = (name, within = 'button, a, [role^=menuitem]') => see(() => {
  const parts = all(within)
  return parts.find(el => el.getAttribute('aria-label') === name || text(el) === name) ?? parts.find(el => el.getAttribute('aria-label')?.startsWith(name) || text(el).startsWith(name))
}, `"${name}"`)
const press = async (name, within) => (await named(name, within)).click()
const point = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse', button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: x, clientY: y }))

/** Small screens keep the sidebar away until it is asked for. */
async function fromSidebar(name) {
  await named('Sidebar')
  if (document.querySelector('.shell.closed')) await press('Sidebar')
  await press(name, '.side button, .side a')
}
/** Menus open on the press itself, not on the click after it. */
async function openMenu(name) {
  const button = await named(name)
  button.focus()
  button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }))
  await see(() => document.querySelector('[role=menu]'), `the ${name} menu`)
}
async function pick(menu, choice) {
  await openMenu(menu)
  // A person's first letter comes before their name.
  const item = await see(() => all('[role^=menuitem]').find(i => text(i).includes(choice)), `"${choice}" in the ${menu} menu`)
  item.click()
}
async function type(selector, words) {
  const box = await see(() => document.querySelector(selector), selector)
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, words)
  box.dispatchEvent(new Event('input', { bubbles: true }))
}
async function shelf(name) {
  await fromSidebar('Library')
  await press(name, '.shelf-card')
}
async function readAboutWater() {
  await fromSidebar('Favorites')
  await press('Making water safe', '.rows button')
  await see(() => document.querySelector('.prose-page'), 'the page')
  await see(() => [...document.images].every(i => i.complete), 'its pictures')
}
async function answer() {
  await fromSidebar('How do I make creek water')
  await see(() => document.querySelector('.turn .lines'), 'the answer')
}
async function search(words) {
  await press('Search')
  await type('[role=dialog] input', words)
  await see(() => all('[role=dialog] [role=group], [role=dialog] [role=listbox]').some(g => text(g).includes('Inside pages')), 'passages')
}

const SCREENS = {
  'home': () => named('Water'),
  'answer': answer,
  'not-found': async () => { await fromSidebar('Who won the 1987'); await named('Guess anyway') },
  'page': readAboutWater,
  'cited': async () => { await answer(); await press('Source 1', '.sources button'); await see(() => document.querySelector('.cited'), 'the cited words') },
  'library': async () => { await fromSidebar('Library'); await named('Survival', '.shelf-card') },
  'shelf': async () => { await shelf('Medicine'); await named('MDWiki', '.card') },
  'collection': async () => { await shelf('Medicine'); await press('MDWiki', '.card'); await named('Burn', '.rows button') },
  'links': async () => { await readAboutWater(); await press('Links'); await see(() => document.querySelector('.web-dot, main .rows li'), 'the links') },
  'search': () => search('water'),
  'favorites': async () => { await fromSidebar('Favorites'); await named('Burn', '.rows button') },
  'sidebar': async () => { await named('Sidebar'); if (document.querySelector('.shell.closed')) await press('Sidebar') },
  'people': async () => { await SCREENS.sidebar(); await openMenu('Profile') },
  'pin': async () => { await SCREENS.sidebar(); await pick('Profile', 'Sam'); await see(() => document.querySelector('[role=dialog] input'), 'the PIN boxes') },
  'themes': () => openMenu('Theme'),
  'pressed': async () => {
    const button = await named('Repair', '.starts button')
    const { left, top, height } = button.getBoundingClientRect()
    point(button, 'pointerdown', left + NEAR_EDGE_PX, top + height / 2)
    await wait(HOLD_MS)
  },
  'simple': async () => { await pick('Theme', 'Glass off'); await answer() },
  'sepia': async () => { await pick('Theme', 'Sepia'); await answer() },
  'oled': async () => { await pick('Theme', 'OLED'); await answer() },
  'contrast-light': async () => { await pick('Theme', 'High contrast light'); await answer() },
  'contrast-dark': async () => { await pick('Theme', 'High contrast dark'); await answer() },
  'big-text': async () => { await pick('Text size', '200%'); await readAboutWater() },
}

const screen = new URLSearchParams(location.search).get('screen')
// Pictures are taken with motion turned down, and a button that doesn't move has no tilt to show.
if (screen === 'pressed') {
  const real = window.matchMedia.bind(window)
  window.matchMedia = query => (query.includes('reduced-motion') ? real('not all') : real(query))
}
addEventListener('DOMContentLoaded', async () => {
  await SCREENS[screen]()
  delete document.documentElement.dataset.loading
})
