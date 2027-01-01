/** Searches as a person types: titles right away, then what pages say once they pause. */
import type { Ref } from 'vue'
import { ref, watch } from 'vue'
import type { PageCard, SearchHit, ShelfId } from '../shared/api'
import { api } from './api'

const TITLES_MS = 80
const PASSAGES_MS = 350
/** One letter matches too much of a big library to be worth reading. */
const FEWEST_LETTERS = 2

export function useLookup(query: Ref<string>, shelf: Ref<ShelfId | undefined>) {
  const titles = ref<PageCard[]>([])
  const hits = ref<SearchHit[]>([])
  const looking = ref(false)

  const pause = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason) })
  })
  watch([query, shelf], async (_now, _before, onCleanup) => {
    const words = query.value.trim()
    const newer = new AbortController()
    onCleanup(() => newer.abort())
    looking.value = words.length >= FEWEST_LETTERS
    if (!looking.value) { titles.value = []; hits.value = []; return }
    try {
      await pause(TITLES_MS, newer.signal)
      titles.value = await api.titles(words, shelf.value, newer.signal)
      await pause(PASSAGES_MS - TITLES_MS, newer.signal)
      hits.value = await api.passages(words, shelf.value, newer.signal)
      looking.value = false
    }
    catch { if (!newer.signal.aborted) looking.value = false }
  })
  return { titles, hits, looking }
}
