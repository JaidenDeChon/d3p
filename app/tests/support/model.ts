/** Stands in for the model: it speaks the same language as a llama.cpp server, from a script. */
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

export type Said = { text: string } | { search: string }
/** What the app sent, newest last. */
export interface Heard { messages: { role: string, content: string }[], tools?: object[], tool_choice?: string, model?: string }
const PIECE = 12

export async function startModel(answer: (heard: Heard) => Said | Promise<Said>) {
  const heard: Heard[] = []
  const server = createServer(async (request, reply) => {
    if (request.url === '/v1/models') return void reply.end(JSON.stringify({ data: [{ id: 'small-model' }] }))
    let body = ''
    for await (const chunk of request) body += chunk
    heard.push(JSON.parse(body))
    const said = await answer(heard.at(-1)!)
    const send = (delta: object) => reply.write(`data: ${JSON.stringify({ choices: [{ delta }] })}\n\n`)
    reply.setHeader('content-type', 'text/event-stream')
    if ('search' in said) {
      const args = JSON.stringify({ query: said.search })
      // Real servers send a call in parts too.
      send({ tool_calls: [{ index: 0, id: 'call-1', function: { name: 'search_library', arguments: '' } }] })
      send({ tool_calls: [{ index: 0, function: { arguments: args.slice(0, PIECE) } }] })
      send({ tool_calls: [{ index: 0, function: { arguments: args.slice(PIECE) } }] })
    }
    else for (let i = 0; i < said.text.length; i += PIECE) send({ content: said.text.slice(i, i + PIECE) })
    reply.end('data: [DONE]\n\n')
  })
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done))
  const { port } = server.address() as AddressInfo
  return { url: `http://127.0.0.1:${port}`, heard, close: () => { server.closeAllConnections(); server.close() } }
}

/** A model that searches first, then answers from the newest passages. */
export const fromLibrary = (search: string, answer: (firstNumber: string) => string) => ({ messages }: Heard): Said => {
  const last = messages.at(-1)!
  return last.role === 'tool' ? { text: answer(/^\[(\d+)\] /m.exec(last.content)?.[1] ?? '0') } : { search }
}
