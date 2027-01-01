/** Asks the local model a question it has to answer from the library, and passes on each step as it happens. */
import type { AskEvent, Outcome, Source, Turn } from '../shared/api.ts'
import { citedIn } from '../shared/answer.ts'
import type { Library } from './library.ts'

const MOST_ROUNDS = 5
/** Every search adds seconds of reading, and extra ones mostly overlap. */
const SEARCHES_A_ROUND = 2
/** Old turns to follow on from. More would leave less room for passages. */
const TURNS_REMEMBERED = 4
const TEMPERATURE = 0.2
const MOST_TOKENS = 3000
const MODEL_CHECK_MS = 1500
export const NOT_FOUND = 'NOT IN THE LIBRARY'

const STYLE = `Write plain, short sentences that anyone can follow, with no headings and no bold. Put each thing to do on its own line and number them. Put any danger on its own line, starting with "Warning:". After the answer, add one last line that starts with "Next:" and gives two short questions the person may want to ask next, separated by "|".`
const FROM_LIBRARY = `You answer questions from an offline library. Always call search_library first, even if you think you know. Search with a few key words, not the whole question. One good search is usually enough; search again only if the passages don't answer the question. Use only what you found, and cite each fact with its passage number, like [1]. Trust references and encyclopedias over community answers. If sources disagree, say so. If the library has no answer, reply with exactly "${NOT_FOUND}" and nothing else. Don't list the sources at the end. ${STYLE}`
const FROM_MEMORY = `The offline library had no answer to this question, and the person asked for your best guess. Give it, say what you are unsure of, and never invent a source. ${STYLE}`

interface ToolCall { id: string, type: 'function', function: { name: string, arguments: string } }
type Message = { role: 'system' | 'user' | 'assistant' | 'tool', content: string, tool_calls?: ToolCall[], tool_call_id?: string }
interface Delta { content?: string, tool_calls?: { index: number, id: string, function?: { name?: string, arguments?: string } }[] }

export interface Question { turn: Pick<Turn, 'id' | 'question'>, before: Turn[], model?: string, guess: boolean }

export class Asking {
  private readonly library: Library
  private readonly url: string
  constructor(library: Library, modelUrl: string) {
    this.library = library
    this.url = modelUrl
  }

  /** The models that are running, or none. */
  async models(): Promise<string[]> {
    try {
      const reply = await fetch(`${this.url}/v1/models`, { signal: AbortSignal.timeout(MODEL_CHECK_MS) })
      return ((await reply.json()) as { data: { id: string }[] }).data.map(m => m.id)
    }
    catch { return [] }
  }

  async* answer({ turn, before, model, guess }: Question, signal: AbortSignal): AsyncGenerator<AskEvent> {
    const found = new Map<number, Source>()
    let text = ''
    const finish = (outcome: Outcome): AskEvent => {
      const used = citedIn(text)
      const sources = outcome === 'answered' || outcome === 'stopped' ? [...found.values()].filter(s => used.includes(s.n)) : outcome === 'no-model' ? [...found.values()] : []
      return { type: 'done', turn: { ...turn, text: outcome === 'not-in-library' ? '' : text, sources, outcome, ...(guess ? { guess: true as const } : {}) } }
    }
    const messages: Message[] = [
      { role: 'system', content: guess ? FROM_MEMORY : FROM_LIBRARY },
      ...before.filter(t => t.outcome === 'answered').slice(-TURNS_REMEMBERED).flatMap((t): Message[] => [{ role: 'user', content: t.question }, { role: 'assistant', content: t.text }]),
      { role: 'user', content: turn.question },
    ]
    this.library.seen.clear()
    try {
      for (let round = 0; ; round++) {
        const calls: ToolCall[] = []
        const from = text.length
        for await (const delta of this.stream(messages, { model, tools: !guess, mayCall: round < MOST_ROUNDS }, signal)) {
          if (delta.content) {
            text += delta.content
            // The words for "nothing found" are for the app, not the person.
            if (!NOT_FOUND.startsWith(text.trim().slice(0, NOT_FOUND.length))) yield { type: 'text', text }
          }
          for (const c of delta.tool_calls ?? []) {
            const call = calls[c.index] ??= { id: c.id, type: 'function', function: { name: '', arguments: '' } }
            call.function.name += c.function?.name ?? ''
            call.function.arguments += c.function?.arguments ?? ''
          }
        }
        if (!calls.length) return yield finish(text.includes(NOT_FOUND) || !text.trim() ? 'not-in-library' : 'answered')
        messages.push({ role: 'assistant', content: text.slice(from), tool_calls: calls })
        // What a model says before it searches is not part of the answer.
        text = text.slice(0, from)
        yield { type: 'text', text }
        for (const [i, call] of calls.entries()) {
          const args = this.read(call.function.arguments)
          if (i < SEARCHES_A_ROUND && typeof args.query === 'string') yield { type: 'searching', query: args.query }
          const content = i < SEARCHES_A_ROUND ? this.run(call.function.name, args) : 'Skipped. Read the other results first; search again only if they fall short.'
          messages.push({ role: 'tool', tool_call_id: call.id, content })
          if (this.keep(content, found)) yield { type: 'sources', sources: [...found.values()] }
        }
      }
    }
    catch (error) {
      if (signal.aborted) return yield finish('stopped')
      if (found.size || text || (await this.models()).length) {
        console.error('The model stopped answering:', error)
        return yield finish('failed')
      }
      // No model is running. The library can still show where to read.
      if (!guess) {
        yield { type: 'searching', query: turn.question }
        this.keep(this.run('search_library', { query: turn.question }), found)
      }
      yield finish('no-model')
    }
  }

  private read(json: string): Record<string, unknown> {
    try { return JSON.parse(json) }
    catch { return {} }
  }
  private run(name: string, args: Record<string, unknown>): string {
    try { return this.library.tools[name]?.run(args) ?? 'No such tool.' }
    catch (error) { return `Search failed: ${(error as Error).message}` }
  }
  /** Remembers the numbered passages in a result. Returns whether any were new. */
  private keep(result: string, found: Map<number, Source>): boolean {
    const before = found.size
    for (const [, digits] of result.matchAll(/^\[(\d+)\] /gm)) {
      const n = Number(digits)
      const source = found.has(n) ? null : this.library.source(n)
      if (source) found.set(n, source)
    }
    return found.size > before
  }

  private async* stream(messages: Message[], { model, tools, mayCall }: { model?: string, tools: boolean, mayCall: boolean }, signal: AbortSignal): AsyncGenerator<Delta> {
    const offered = Object.entries(this.library.tools).map(([name, t]) => ({ type: 'function', function: { name, description: t.description, parameters: t.inputSchema } }))
    const reply = await fetch(`${this.url}/v1/chat/completions`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal,
      body: JSON.stringify({ model, messages, temperature: TEMPERATURE, max_tokens: MOST_TOKENS, stream: true, ...(tools ? { tools: offered, tool_choice: mayCall ? 'auto' : 'none' } : {}) }),
    })
    if (!reply.ok || !reply.body) throw new Error(`The model answered ${reply.status}`)
    let rest = ''
    for await (const chunk of reply.body.pipeThrough(new TextDecoderStream())) {
      const lines = (rest + chunk).split('\n')
      rest = lines.pop()!
      for (const line of lines) {
        if (!line.startsWith('data: ') || line.includes('[DONE]')) continue
        const delta = JSON.parse(line.slice('data: '.length)).choices?.[0]?.delta
        if (delta) yield delta
      }
    }
  }
}
