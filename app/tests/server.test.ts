import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import type { AskEvent, Collection, Graph, LibraryPage, Me, PageCard, PageList, SearchHit } from '../shared/api.ts'
import { startApp } from './support/app.ts'
import type { Said } from './support/model.ts'
import { fromLibrary, startModel } from './support/model.ts'
import type { Heard } from './support/model.ts'

const BURN = 'mdwiki_en_all_maxi:Burn'
let say: (heard: Heard) => Said | Promise<Said>
let model: Awaited<ReturnType<typeof startModel>>
let app: Awaited<ReturnType<typeof startApp>>
before(async () => {
  model = await startModel(heard => say(heard))
  app = await startApp(model.url)
})
after(() => { app.close(); model.close() })

const titles = (pages: PageCard[]) => pages.map(p => p.title)
async function ask(body: object): Promise<AskEvent[]> {
  const reply = await app.send('POST', '/api/me/ask', body)
  return (await reply.text()).split('\n\n').filter(Boolean).map(e => JSON.parse(e.replace(/^data: /, '')))
}
const end = (events: AskEvent[]) => {
  const last = events.at(-1)!
  assert(last.type === 'done')
  return last.turn
}

test('each collection is on its shelf', async () => {
  const all: Collection[] = await app.json('/api/collections')
  assert.deepEqual(all.map(c => [c.title, c.shelf, c.pages]).sort(), [['MDWiki', 'medicine', 4], ['Ready.gov', 'survival', 2]])
})

test('a collection lists its pages in order, without other names for them', async () => {
  const all: PageList = await app.json('/api/collections/mdwiki_en_all_maxi')
  assert.deepEqual(titles(all.pages), ['Blister', 'Burn', 'Friction', 'Wound'])
  assert.equal(all.next, null)
  const b: PageList = await app.json('/api/collections/mdwiki_en_all_maxi?from=bu')
  assert.deepEqual(titles(b.pages), ['Burn'])
})

test('a page keeps its words, tables, pictures and links, and nothing that runs or reaches out', async () => {
  const page: LibraryPage = await app.json(`/api/page?id=${BURN}`)
  assert.equal(page.title, 'Burn')
  assert.match(page.html, /Cool the burn with cool running water/)
  assert.match(page.html, /data-page="mdwiki_en_all_maxi:Blister"/)
  assert.match(page.html, /data-page="mdwiki_en_all_maxi:Wound"/)
  assert.match(page.html, /<table>/)
  assert.match(page.html, /more online/)
  assert.doesNotMatch(page.html, /script|onclick|onerror|javascript:|example\.org|Every burn article/)
  const picture = /src="([^"]+)"/.exec(page.html)![1]
  const file = await app.visit(picture)
  assert.equal(file.headers.get('content-type'), 'image/png')
  assert.match(file.headers.get('content-security-policy')!, /sandbox/)
  const book = await app.visit('/api/file/mdwiki_en_all_maxi/papers/first-aid.pdf')
  assert.equal(book.headers.get('content-security-policy'), null)
  assert.equal(book.headers.get('x-content-type-options'), 'nosniff')
})

test('another name for a page opens that page', async () => {
  const page: LibraryPage = await app.json('/api/page?id=mdwiki_en_all_maxi:Scald')
  assert.equal(page.id, BURN)
})

test('a page that is not there says so', async () => {
  for (const path of ['page?id=mdwiki_en_all_maxi:Nope', 'page?id=nope:Burn', 'graph?id=nope:Burn', 'collections/nope', 'file/mdwiki_en_all_maxi/nope.png', 'nope']) {
    assert.equal((await app.visit(`/api/${path}`)).status, 404, path)
  }
})

test('search finds titles and passages, on every shelf or on one', async () => {
  assert.equal((await app.json('/api/titles?q=bur') as PageCard[])[0].title, 'Burn')
  const hits: SearchHit[] = await app.json('/api/passages?q=creek%20water%20safe')
  assert.equal(hits[0].title, 'Making water safe')
  assert.match(hits[0].passage, /rolling boil/)
  const medical: SearchHit[] = await app.json('/api/passages?q=creek%20water%20safe&shelf=medicine')
  assert(medical.every(h => h.shelf === 'medicine'))
})

test('the links around a page, one and two steps out', async () => {
  const one: Graph = await app.json(`/api/graph?id=${BURN}&steps=1`)
  assert.deepEqual(one.spots.map(s => [s.title, s.step]).sort(), [['Blister', 1], ['Burn', 0], ['Wound', 1]])
  const two: Graph = await app.json(`/api/graph?id=${BURN}&steps=2`)
  const friction = two.spots.find(s => s.title === 'Friction')!
  assert.equal(friction.step, 2)
  assert.equal(friction.parent, 'mdwiki_en_all_maxi:Blister')
})

test('surprise me stays on the shelf', async () => {
  const page: PageCard = await app.json('/api/surprise?shelf=survival')
  assert.equal(page.shelf, 'survival')
})

test('an answer arrives in steps, and keeps only the sources it used', async () => {
  say = fromLibrary('creek water safe', n => `1. Bring it to a rolling boil for one minute. [${n}]\nWarning: Let it cool. [${n}]\nNext: How do I store it? | Can I use bleach?`)
  const events = await ask({ question: 'How do I make creek water safe to drink?' })
  const order = events.map(e => e.type).filter((type, i, all) => type !== all[i - 1])
  assert.deepEqual(order, ['started', 'text', 'searching', 'sources', 'text', 'done'])
  const turn = end(events)
  assert.equal(turn.outcome, 'answered')
  assert.deepEqual(turn.sources.map(s => s.title), ['Making water safe'])
  assert.match(turn.sources[0].passage, /rolling boil/)

  const { me }: { me: Me } = await app.json('/api/people')
  assert.equal(me.chats[0].title, 'How do I make creek water safe to drink?')
  const chat = await app.json(`/api/me/chats/${me.chats[0].id}`)
  assert.equal(chat.turns[0].text, turn.text)
})

test('a follow-up hears the chat so far', async () => {
  say = fromLibrary('store water', n => `Keep a gallon a day for each person. [${n}]`)
  const { me }: { me: Me } = await app.json('/api/people')
  await ask({ question: 'How much should I keep?', chat: me.chats[0].id })
  assert(model.heard.at(-1)!.messages.some(m => m.role === 'assistant' && /rolling boil/.test(m.content)))
  assert.equal((await app.json(`/api/me/chats/${me.chats[0].id}`)).turns.length, 2)
})

test('nothing in the library says so, and a guess takes its place', async () => {
  say = () => ({ text: 'NOT IN THE LIBRARY' })
  const events = await ask({ question: 'Who won the 1987 pennant?' })
  assert(!events.some(e => e.type === 'text' && e.text.includes('NOT')))
  const missed = end(events)
  assert.equal(missed.outcome, 'not-in-library')
  assert.equal(missed.text, '')

  say = () => ({ text: 'I think it was Minnesota, but I am not sure.' })
  const started = events[0]
  assert(started.type === 'started')
  const guessed = end(await ask({ question: missed.question, chat: started.chat.id, guess: missed.id }))
  assert.equal(guessed.guess, true)
  assert.equal(model.heard.at(-1)!.tools, undefined)
  const chat = await app.json(`/api/me/chats/${started.chat.id}`)
  assert.equal(chat.turns.length, 1)
  assert.match(chat.turns[0].text, /Minnesota/)
})

test('a model that keeps searching is made to answer', async () => {
  say = ({ tool_choice }) => (tool_choice === 'none' ? { text: 'Enough looking.' } : { search: 'water' })
  assert.equal(end(await ask({ question: 'Water?' })).text, 'Enough looking.')
})

test('with no model running, it shows where to read', async () => {
  const alone = await startApp('http://127.0.0.1:9')
  try {
    const reply = await alone.send('POST', '/api/me/ask', { question: 'How do I cool a burn?' })
    const turn = end((await reply.text()).split('\n\n').filter(Boolean).map(e => JSON.parse(e.replace(/^data: /, ''))))
    assert.equal(turn.outcome, 'no-model')
    assert(turn.sources.some(s => s.title === 'Burn'))
  }
  finally { alone.close() }
})

test('a PIN keeps a person\'s things apart', async () => {
  await app.send('POST', '/api/people', { name: 'Sam', pin: '1234' })
  await app.send('PUT', '/api/me/favorites', { favorites: [{ kind: 'page', id: BURN, title: 'Burn', folder: 'Hurt', shelf: 'medicine' }], folders: ['Hurt'] })
  const { me }: { me: Me } = await app.json('/api/people')
  assert.equal(me.name, 'Sam')
  assert.equal(me.favorites[0].folder, 'Hurt')
  assert.equal(me.chats.length, 0)

  await app.send('POST', '/api/lock', {})
  assert.equal((await app.json('/api/people')).me.name, 'Guest')
  const open = (pin: string) => app.send('POST', `/api/people/${me.id}/open`, { pin })
  assert.equal((await open('1111')).status, 403)
  assert.equal((await open('1234')).status, 200)
  assert.equal((await app.json('/api/people')).me.favorites.length, 1)

  const folder = join(app.dir, 'people')
  const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter(f => statSync(join(folder, f)).isFile())
  assert(files.every(f => !readFileSync(join(folder, f), 'utf8').includes('1234')))
  assert(files.every(f => (statSync(join(folder, f)).mode & 0o077) === 0))
})

test('guessing a PIN has to wait', async () => {
  await app.send('POST', '/api/lock', {})
  const sam = app.people.list().find(p => p.name === 'Sam')!
  const TRIES = 5
  for (let i = 1; i < TRIES; i++) assert.equal((await app.send('POST', `/api/people/${sam.id}/open`, { pin: '0000' })).status, 403)
  assert.equal((await app.send('POST', `/api/people/${sam.id}/open`, { pin: '0000' })).status, 429)
  // Even the right one waits now.
  assert.equal((await app.send('POST', `/api/people/${sam.id}/open`, { pin: '1234' })).status, 429)
})

test('no other site can use it', async () => {
  assert.equal((await app.visit('/api/people', { headers: { origin: 'https://example.org' } })).status, 403)
  assert.match((await app.visit('/')).headers.get('content-security-policy')!, /default-src 'self'/)
})
