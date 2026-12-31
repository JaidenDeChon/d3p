import { ref } from 'vue'

/** Reads aloud with a voice stored on the computer, so it needs no internet. */
const START_LIMIT_MS = 4000
const RATE = 0.95

export const NO_VOICE = 'This browser has no voice to read with.'

export function useSpeech(announce: (text: string) => void) {
  const speaking = ref<string | null>(null)
  const problem = ref<string | null>(null)
  let turn = 0

  function stop() {
    turn++
    speaking.value = null
    globalThis.speechSynthesis?.cancel()
  }

  function play(id: string, text: string) {
    stop()
    problem.value = null
    const synth = globalThis.speechSynthesis
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      problem.value = id
      announce(NO_VOICE)
      return
    }
    const mine = turn
    const said = new SpeechSynthesisUtterance(text)
    const local = synth.getVoices().find(v => v.localService && v.lang.startsWith('en'))
    if (local) said.voice = local
    said.lang = 'en-US'
    said.rate = RATE
    const fail = () => {
      if (mine !== turn) return
      stop()
      problem.value = id
      announce(NO_VOICE)
    }
    const watch = setTimeout(fail, START_LIMIT_MS)
    said.onstart = () => clearTimeout(watch)
    said.onend = () => {
      clearTimeout(watch)
      if (mine === turn) speaking.value = null
    }
    said.onerror = () => {
      clearTimeout(watch)
      fail()
    }
    speaking.value = id
    synth.speak(said)
  }

  const toggle = (id: string, text: string) => (speaking.value === id ? stop() : play(id, text))
  return { speaking, problem, toggle, stop }
}
