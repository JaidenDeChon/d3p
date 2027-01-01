/** Starts the whole app on a free port, with a tiny library and a stand-in model. */
import { serve } from '@hono/node-server'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { makeApp } from '../../server/app.ts'
import { Asking } from '../../server/asking.ts'
import { config } from '../../server/config.ts'
import { Library } from '../../server/library.ts'
import { People } from '../../server/people.ts'
import { makeLibrary } from './library.ts'

export async function startApp(modelUrl: string) {
  const dir = mkdtempSync(join(tmpdir(), 'ddp-'))
  const library = new Library([await makeLibrary(dir)], config.sources)
  const people = new People(join(dir, 'people'))
  const app = makeApp({ library, asking: new Asking(library, modelUrl), people, screens: config.screens, storage: dir })
  const started = await new Promise<{ url: string, close: () => void }>((resolve) => {
    const server = serve({ fetch: app.fetch, port: 0, hostname: '127.0.0.1' }, ({ port }) => resolve({ url: `http://localhost:${port}`, close: () => server.close() }))
  })
  let cookie = ''
  /** Keeps the sign-in cookie, as a browser would. */
  const visit = async (path: string, init: RequestInit = {}) => {
    const reply = await fetch(new URL(path, started.url), { ...init, headers: { ...Object.fromEntries(new Headers(init.headers)), cookie } })
    const set = reply.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    return reply
  }
  const json = async (path: string, init?: RequestInit) => (await visit(path, init)).json()
  const send = (method: string, path: string, body: object) => visit(path, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  return { ...started, dir, library, people, visit, json, send, close: () => { started.close(); rmSync(dir, { recursive: true, force: true }) } }
}
