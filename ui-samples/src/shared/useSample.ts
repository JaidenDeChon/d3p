import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import type { Answer } from './library'
import { CHATS, NOT_FOUND, answer, findAnswer, page, plainText } from './library'
import type { Result } from './search'
import { useSpeech } from './speech'

export interface Turn { id: string, question: string, answer: Answer, state: 'looking' | 'writing' | 'done', shown: number }

const LOOK_MS = 700
const WORD_MS = 45
const COPIED_MS = 1800
const ROOMY_REM = 62

export const wordCount = (a: Answer) => a.lines.reduce((sum, l) => sum + l.text.split(' ').length, 0)

/** Everything the samples share: the chat, the open page, saved answers, search and sidebar. */
export function useSample() {
  let next = 0
  const newTurn = (question: string, a: Answer, done: boolean): Turn => reactive({ id: `t${next++}`, question, answer: a, state: done ? 'done' : 'looking', shown: done ? wordCount(a) : 0 })
  const chatTurns = (id: string) => CHATS.find(c => c.id === id)!.answers.map(a => newTurn(answer(a).question, answer(a), true))

  const turns = ref<Turn[]>(chatTurns('chat-water'))
  const chat = ref<string | null>('chat-water')
  const openPage = ref<string | null>(null)
  const searching = ref(false)
  const draft = ref('')
  const saved = ref<string[]>([])
  const copied = ref<string | null>(null)
  const notice = ref('')
  const sideOpen = ref(true)
  const roomy = ref(true)
  const scroller = ref<HTMLElement | null>(null)
  let timers: ReturnType<typeof setTimeout>[] = []

  const announce = (text: string) => { notice.value = ''; nextTick(() => { notice.value = text }) }
  const speech = useSpeech(announce)

  const latest = computed(() => turns.value.at(-1) ?? null)
  const busy = computed(() => latest.value !== null && latest.value.state !== 'done')
  const title = computed(() => (openPage.value ? page(openPage.value).title : CHATS.find(c => c.id === chat.value)?.title ?? latest.value?.question ?? 'New chat'))

  const still = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function toEnd(jump = false) {
    nextTick(() => scroller.value?.scrollTo?.({ top: scroller.value.scrollHeight, behavior: jump || still() ? 'instant' : 'smooth' }))
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = [] }

  function finish(turn: Turn) {
    turn.shown = wordCount(turn.answer)
    turn.state = 'done'
    announce(`Answer: ${plainText(turn.answer)}`)
    toEnd()
  }
  function write(turn: Turn) {
    if (still()) return finish(turn)
    turn.state = 'writing'
    const step = () => {
      turn.shown++
      if (turn.shown >= wordCount(turn.answer)) return finish(turn)
      timers.push(setTimeout(step, WORD_MS))
    }
    step()
  }
  function ask(question: string) {
    const text = question.trim()
    if (!text || busy.value) return
    speech.stop()
    openPage.value = null
    if (!turns.value.length) chat.value = null
    const turn = newTurn(text, findAnswer(text), false)
    turns.value.push(turn)
    draft.value = ''
    announce('Looking in the library')
    toEnd()
    timers.push(setTimeout(() => write(turn), LOOK_MS))
  }
  function leave() { clearTimers(); speech.stop(); openPage.value = null; if (!roomy.value) sideOpen.value = false }
  function newChat() { leave(); turns.value = []; chat.value = null; draft.value = '' }
  function openChat(id: string) { leave(); turns.value = chatTurns(id); chat.value = id; toEnd(true) }
  function readPage(id: string) { leave(); if (busy.value) finish(latest.value!); openPage.value = id; nextTick(() => scroller.value?.scrollTo?.({ top: 0 })) }
  function choose(result: Result) {
    searching.value = false
    if (result.kind === 'page') readPage(result.id)
    else if (result.kind === 'chat') openChat(result.id)
    else ask(result.id)
  }

  async function copy(turn: Turn) {
    const text = plainText(turn.answer)
    try { await navigator.clipboard.writeText(text) }
    catch {
      const box = Object.assign(document.createElement('textarea'), { value: text })
      document.body.append(box)
      box.select()
      const worked = document.execCommand?.('copy')
      box.remove()
      if (!worked) return announce('Copying is blocked here')
    }
    copied.value = turn.id
    announce('Copied')
    timers.push(setTimeout(() => { copied.value = null }, COPIED_MS))
  }
  const play = (turn: Turn) => speech.toggle(turn.id, plainText(turn.answer))
  function save(turn: Turn) {
    const has = saved.value.includes(turn.question)
    saved.value = has ? saved.value.filter(q => q !== turn.question) : [...saved.value, turn.question]
    announce(has ? 'Removed from favorites' : 'Added to favorites')
  }

  function measure() {
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const now = window.innerWidth / rem >= ROOMY_REM
    if (now !== roomy.value) { roomy.value = now; sideOpen.value = now }
  }
  function keys(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      searching.value = !searching.value
    }
    if (event.key === 'Escape' && !roomy.value && sideOpen.value && !searching.value) sideOpen.value = false
  }
  let watcher: MutationObserver | undefined
  onMounted(() => {
    measure()
    toEnd(true)
    document.fonts?.ready.then(() => toEnd(true))
    window.addEventListener('resize', measure)
    window.addEventListener('keydown', keys)
    watcher = new MutationObserver(measure)
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  })
  onBeforeUnmount(() => {
    clearTimers()
    speech.stop()
    watcher?.disconnect()
    window.removeEventListener('resize', measure)
    window.removeEventListener('keydown', keys)
  })

  return reactive({ turns, chat, latest, busy, title, openPage, searching, draft, saved, copied, notice, sideOpen, roomy, scroller,
    speaking: speech.speaking, voiceProblem: speech.problem, ask, newChat, openChat, readPage, choose, copy, play, save })
}
export type Sample = ReturnType<typeof useSample>
export { NOT_FOUND }
