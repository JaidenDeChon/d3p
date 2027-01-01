/** Runs the app on the sample library with a scripted model. Open `/` to use it, or `/?screen=answer` to go straight to
    one screen. The UI screenshots check takes its pictures from here. The screens are listed in screens.js. */
import { serve } from '@hono/node-server'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { makeApp } from '../../server/app.ts'
import { Asking } from '../../server/asking.ts'
import { config } from '../../server/config.ts'
import { Library } from '../../server/library.ts'
import { People } from '../../server/people.ts'
import type { Heard, Said } from '../support/model.ts'
import { startModel } from '../support/model.ts'
import { makeSampleLibrary } from './library.ts'

const SCREENS = '/sample-screens.js'
const GUEST = 'guest'
const WATER = 'How do I make creek water safe to drink?'
const PENNANT = 'Who won the 1987 pennant?'

/** Looks the question up, then answers from the first passage it was given. */
function answer({ messages }: Heard): Said {
  const question = messages.findLast(m => m.role === 'user')!.content
  if (question === PENNANT) return { text: 'NOT IN THE LIBRARY' }
  const last = messages.at(-1)!
  if (last.role !== 'tool') return { search: question === WATER ? 'creek water safe boil' : question }
  const first = /^\[(\d+)\] /m.exec(last.content)?.[1]
  if (!first) return { text: 'NOT IN THE LIBRARY' }
  return question === WATER
    ? { text: `1. If the water is cloudy, let it settle, then pour it through a clean cloth. [${first}]\n2. Bring it to a rolling boil for one full minute. Above 6,500 feet, boil it for three minutes. [${first}]\n3. Let it cool with the lid on. [${first}]\nWarning: Boiling kills germs, but it doesn't take out chemicals or salt. [${first}]\nNext: How do I store it? | What if I can't boil it?` }
    : { text: `This is a scripted answer, to show how one looks. Open its source to read more. [${first}]` }
}

const dir = mkdtempSync(join(tmpdir(), 'ddp-sample-'))
const model = await startModel(answer)
const people = new People(join(dir, 'people'))
const library = new Library([await makeSampleLibrary(dir)], config.sources)
const app = makeApp({ library, asking: new Asking(library, model.url), people, screens: config.screens, storage: dir })

/** Kept from the start, so each picture shows the same chats and favorites. */
for (const question of [PENNANT, WATER]) {
  const reply = await app.request('http://localhost/api/me/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question }) })
  await reply.text()
}
people.keep(GUEST, [
  { kind: 'page', id: 'mdwiki_en_all_maxi:Burn', title: 'Burn', folder: 'First aid', shelf: 'medicine' },
  { kind: 'page', id: 'mdwiki_en_all_maxi:Bleeding', title: 'Bleeding', folder: 'First aid', shelf: 'medicine' },
  { kind: 'page', id: 'ready.gov_en_all:make-water-safe', title: 'Making water safe', folder: '', shelf: 'survival' },
  { kind: 'page', id: 'ifixit_en_all:bike-tube', title: 'Patch a bike tube', folder: '', shelf: 'repair' },
], ['First aid'])
people.add('Sam', '1234')

const script = readFileSync(new URL('./screens.js', import.meta.url))
async function answerRequest(request: Request): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url)
  if (pathname === SCREENS) return new Response(script, { headers: { 'content-type': 'text/javascript' } })
  const reply = await app.fetch(request)
  if (pathname !== '/' || !searchParams.has('screen')) return reply
  // Marked as loading until the screen is up, which is what the screenshots check waits for.
  const page = (await reply.text()).replace('<html', '<html data-loading="true"').replace('<head>', `<head><script src="${SCREENS}"></script>`)
  const headers = new Headers(reply.headers)
  headers.delete('content-length')
  return new Response(page, { headers })
}
serve({ fetch: answerRequest, port: config.port, hostname: '127.0.0.1' }, ({ port }) => console.log(`The sample is at http://localhost:${port}`))
