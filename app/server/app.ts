/** Everything the screens can ask the server for. */
import { serveStatic } from '@hono/node-server/serve-static'
import type { Context } from 'hono'
import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { secureHeaders } from 'hono/secure-headers'
import { streamSSE } from 'hono/streaming'
import { randomUUID } from 'node:crypto'
import type { AskRequest, Device, Favorite, ShelfId } from '../shared/api.ts'
import type { Asking } from './asking.ts'
import { battery, freeBytes } from './device.ts'
import type { Library } from './library.ts'
import type { People } from './people.ts'
import { PIN } from './people.ts'

const SESSION = 'person'
const LONGEST_QUESTION = 2000
const LONGEST_NAME = 40
const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]'])
const PDF = 'application/pdf'
const NOT_HERE = { error: 'not-found' }

export interface Parts { library: Library, asking: Asking, people: People, screens: string, storage: string }

export function makeApp({ library, asking, people, screens, storage }: Parts) {
  const app = new Hono()
  const me = (c: Context) => people.who(getCookie(c, SESSION))
  const enter = (c: Context, token: string) => {
    people.leave(getCookie(c, SESSION) ?? '')
    setCookie(c, SESSION, token, { httpOnly: true, sameSite: 'Strict', path: '/' })
  }
  const shelf = (c: Context) => c.req.query('shelf') as ShelfId | undefined
  /** One model, one answer at a time. A new question stops the last one. */
  let current: AbortController | undefined

  // Only this computer's own browser may ask, even if another site's address is pointed here.
  app.use(async (c, next) => {
    const origin = c.req.header('origin')
    const own = LOCAL.has(new URL(c.req.url).hostname) && (!origin || LOCAL.has(new URL(origin).hostname))
    return own ? next() : c.json({ error: 'only-from-this-computer' }, 403)
  })
  // A file from the library is only ever looked at, so scripts inside one never run. A browser's own PDF reader
  // can't open inside that limit, and it runs nothing that could reach this page.
  app.use('/api/file/*', async (c, next) => {
    await next()
    if (c.res.headers.get('content-type') === PDF) c.res.headers.delete('content-security-policy')
    else c.res.headers.set('content-security-policy', 'sandbox; default-src \'none\'; img-src \'self\'; style-src \'unsafe-inline\'')
  })
  // The page can load nothing from anywhere else, so nothing a library page holds can reach out.
  app.use(secureHeaders({ contentSecurityPolicy: { defaultSrc: ['\'self\''], styleSrc: ['\'self\'', '\'unsafe-inline\''], imgSrc: ['\'self\'', 'data:'], objectSrc: ['\'none\''], baseUri: ['\'none\''], formAction: ['\'self\''] } }))

  app.get('/api/device', async c => c.json<Device>({ battery: await battery(), freeBytes: await freeBytes(storage), models: await asking.models() }))

  app.get('/api/collections', c => c.json(library.collections()))
  app.get('/api/collections/:id', (c) => {
    const list = library.list(c.req.param('id'), c.req.query('from') ?? '', Number(c.req.query('skip') ?? 0))
    return list ? c.json(list) : c.json(NOT_HERE, 404)
  })
  app.get('/api/surprise', (c) => {
    const page = library.surprise({ shelf: shelf(c), book: c.req.query('book') })
    return page ? c.json(page) : c.json(NOT_HERE, 404)
  })
  app.get('/api/titles', c => c.json(library.titles(c.req.query('q') ?? '', shelf(c))))
  app.get('/api/passages', c => c.json(library.passages(c.req.query('q') ?? '', shelf(c))))
  app.get('/api/page', (c) => {
    const page = library.page(c.req.query('id') ?? '')
    return page ? c.json(page) : c.json(NOT_HERE, 404)
  })
  app.get('/api/graph', (c) => {
    const graph = library.graph(c.req.query('id') ?? '', c.req.query('steps') === '1' ? 1 : 2)
    return graph ? c.json(graph) : c.json(NOT_HERE, 404)
  })
  app.get('/api/file/:book/:path{.+}', (c) => {
    const file = library.file(c.req.param('book'), c.req.param('path'))
    if (!file) return c.json(NOT_HERE, 404)
    return c.body(new Uint8Array(file.data), 200, { 'content-type': file.type })
  })

  app.get('/api/people', c => c.json({ people: people.list(), me: people.me(me(c)) }))
  app.post('/api/people', async (c) => {
    const { name = '', pin = '' } = await c.req.json<{ name?: string, pin?: string }>()
    const clean = name.trim().slice(0, LONGEST_NAME)
    if (!clean || (pin && !PIN.test(pin))) return c.json({ error: 'name-or-pin' }, 400)
    enter(c, people.add(clean, pin))
    return c.json({ ok: true })
  })
  app.post('/api/people/:id/open', async (c) => {
    const { pin } = await c.req.json<{ pin?: string }>()
    const opened = people.open(c.req.param('id'), pin)
    if (!opened) return c.json(NOT_HERE, 404)
    if ('waitMs' in opened) return c.json(opened, 429)
    if ('wrong' in opened) return c.json(opened, 403)
    enter(c, opened.token)
    return c.json({ ok: true })
  })
  app.post('/api/lock', (c) => {
    people.leave(getCookie(c, SESSION) ?? '')
    deleteCookie(c, SESSION)
    return c.json({ ok: true })
  })
  app.put('/api/me/favorites', async (c) => {
    const { favorites, folders } = await c.req.json<{ favorites: Favorite[], folders: string[] }>()
    people.keep(me(c), favorites, folders)
    return c.json({ ok: true })
  })
  app.get('/api/me/chats/:id', (c) => {
    const chat = people.chat(me(c), c.req.param('id'))
    return chat ? c.json(chat) : c.json(NOT_HERE, 404)
  })

  app.post('/api/me/ask', async (c) => {
    const who = me(c)
    const ask = await c.req.json<AskRequest>()
    const question = ask.question.trim().slice(0, LONGEST_QUESTION)
    if (!question) return c.json({ error: 'no-question' }, 400)
    const chat = (ask.chat && people.chat(who, ask.chat)) || people.startChat(who, question)
    const turn = { id: ask.guess ?? randomUUID(), question }
    const before = chat.turns.filter(t => t.id !== turn.id)
    current?.abort()
    const stop = current = new AbortController()
    return streamSSE(c, async (out) => {
      out.onAbort(() => stop.abort())
      const send = (event: object) => out.writeSSE({ data: JSON.stringify(event) })
      await send({ type: 'started', chat: { id: chat.id, title: chat.title }, turn: turn.id })
      for await (const event of asking.answer({ turn, before, model: ask.model, guess: Boolean(ask.guess) }, stop.signal)) {
        if (event.type === 'done') people.addTurn(who, chat.id, event.turn)
        await send(event)
      }
    })
  })

  app.all('/api/*', c => c.json(NOT_HERE, 404))
  app.use('*', serveStatic({ root: screens }))
  return app
}
