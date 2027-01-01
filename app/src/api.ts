/** Talks to the app's own server on this computer. */
import type { AskEvent, AskRequest, Chat, Collection, Device, Favorite, Graph, LibraryPage, Me, PageCard, PageList, Person, SearchHit, ShelfId } from '../shared/api'

export class Refused extends Error {
  readonly status: number
  readonly body: Record<string, unknown>
  constructor(status: number, body: Record<string, unknown>) {
    super(`The server answered ${status}`)
    this.status = status
    this.body = body
  }
}

async function get<T>(path: string, query: Record<string, string | number | undefined> = {}, signal?: AbortSignal): Promise<T> {
  const asked = new URLSearchParams(Object.entries(query).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)]])))
  return read<T>(await fetch(`/api/${path}?${asked}`, { signal }))
}
async function send<T>(method: 'POST' | 'PUT', path: string, body: object = {}): Promise<T> {
  return read<T>(await fetch(`/api/${path}`, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }))
}
async function read<T>(reply: Response): Promise<T> {
  const body = await reply.json()
  if (!reply.ok) throw new Refused(reply.status, body)
  return body
}

export const api = {
  device: () => get<Device>('device'),
  collections: () => get<Collection[]>('collections'),
  list: (id: string, from: string, skip: number) => get<PageList>(`collections/${encodeURIComponent(id)}`, { from, skip }),
  surprise: (where: { shelf?: ShelfId, book?: string }) => get<PageCard>('surprise', where),
  titles: (q: string, shelf: ShelfId | undefined, signal: AbortSignal) => get<PageCard[]>('titles', { q, shelf }, signal),
  passages: (q: string, shelf: ShelfId | undefined, signal: AbortSignal) => get<SearchHit[]>('passages', { q, shelf }, signal),
  page: (id: string) => get<LibraryPage>('page', { id }),
  graph: (id: string, steps: 1 | 2) => get<Graph>('graph', { id, steps }),
  people: () => get<{ people: Person[], me: Me }>('people'),
  add: (name: string, pin: string) => send('POST', 'people', { name, pin }),
  open: (id: string, pin?: string) => send('POST', `people/${id}/open`, { pin }),
  keep: (favorites: Favorite[], folders: string[]) => send('PUT', 'me/favorites', { favorites, folders }),
  chat: (id: string) => get<Chat>(`me/chats/${id}`),

  async* ask(request: AskRequest, signal: AbortSignal): AsyncGenerator<AskEvent> {
    const reply = await fetch('/api/me/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request), signal })
    if (!reply.ok || !reply.body) throw new Refused(reply.status, {})
    const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader()
    let rest = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      const events = (rest + value).split('\n\n')
      rest = events.pop()!
      for (const event of events) yield JSON.parse(event.replace(/^data: /, ''))
    }
  },
}
