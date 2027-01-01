/** The open chat: asking, the answer as it arrives, copying and reading aloud. */
import { computed, reactive, ref } from 'vue'
import type { AskRequest, Source, Turn } from '../shared/api'
import { plainText, readAnswer } from '../shared/answer'
import { api } from './api'
import type { useScreen } from './screen'
import { useSpeech } from './speech'

const COPIED_MS = 1800

/** A turn while it is on screen. `looking` is what is being searched for. */
export interface LiveTurn extends Omit<Turn, 'outcome'> { outcome: Turn['outcome'] | null, looking: string }

export function useTalk({ announce, toEnd }: ReturnType<typeof useScreen>, started: (chat: { id: string, title: string }) => void) {
  const turns = ref<LiveTurn[]>([])
  const chat = ref<string | null>(null)
  const draft = ref('')
  const copied = ref<string | null>(null)
  const speech = useSpeech(announce)
  let stop: AbortController | undefined

  const latest = computed(() => turns.value.at(-1))
  const busy = computed(() => turns.value.some(t => t.outcome === null))
  const words = (turn: { text: string }) => plainText(readAnswer(turn.text))

  const hush = () => speech.stop()
  const halt = () => stop?.abort()
  function clear() {
    stop?.abort()
    hush()
    turns.value = []
    chat.value = null
    draft.value = ''
  }
  async function open(id: string) {
    clear()
    chat.value = id
    const kept = await api.chat(id)
    // Someone may have moved on while it loaded.
    if (chat.value !== id) return
    turns.value = kept.turns.map(t => reactive({ ...t, looking: '' }))
    toEnd(true)
  }

  async function ask(question: string, model?: string) {
    const text = question.trim()
    if (!text || busy.value) return
    draft.value = ''
    const turn: LiveTurn = reactive({ id: '', question: text, text: '', sources: [], outcome: null, looking: '' })
    turns.value.push(turn)
    announce('Looking in the library')
    toEnd()
    await run(turn, { question: text, chat: chat.value ?? undefined, model })
  }
  /** Answers a question again from what the model remembers, when the library had nothing. */
  const guess = (turn: LiveTurn, model?: string) => {
    Object.assign(turn, { text: '', sources: [], outcome: null, looking: '', guess: true })
    return run(turn, { question: turn.question, chat: chat.value ?? undefined, model, guess: turn.id })
  }
  async function run(turn: LiveTurn, request: AskRequest) {
    speech.stop()
    const mine = stop = new AbortController()
    try {
      for await (const event of api.ask(request, mine.signal)) {
        if (event.type === 'started') { turn.id = event.turn; chat.value = event.chat.id; started(event.chat) }
        else if (event.type === 'searching') turn.looking = event.query
        else if (event.type === 'sources') turn.sources = event.sources
        else if (event.type === 'text') turn.text = event.text
        else Object.assign(turn, event.turn)
      }
    }
    catch { /* Stopped, or the server is gone. Either way the turn ends below. */ }
    turn.outcome ??= mine.signal.aborted ? 'stopped' : 'failed'
    if (!turns.value.includes(turn)) return
    announce(turn.outcome === 'answered' ? `Answer: ${words(turn)}` : 'No answer')
    toEnd()
  }

  async function copy(turn: LiveTurn) {
    try { await navigator.clipboard.writeText(words(turn)) }
    catch { return announce('Copying is blocked here') }
    copied.value = turn.id
    announce('Copied')
    setTimeout(() => { copied.value = null }, COPIED_MS)
  }
  const play = (id: string, text: string) => speech.toggle(id, text)

  return { turns, chat, draft, copied, latest, busy, speaking: speech.speaking, voiceProblem: speech.problem, words, stop: halt, hush, clear, open, ask, guess, copy, play }
}

/** One entry for each page, however many passages of it were cited. */
export function pagesOf(sources: Source[]) {
  const pages = new Map<string, Source & { numbers: number[] }>()
  for (const s of sources) {
    const page = pages.get(s.id)
    if (page) page.numbers.push(s.n)
    else pages.set(s.id, { ...s, numbers: [s.n] })
  }
  return [...pages.values()]
}
