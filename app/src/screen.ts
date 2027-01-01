/** The room there is, the sidebar, scrolling, and what screen readers are told. */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const ROOMY_REM = 62
const DEFAULT_REM_PX = 16

export function useScreen() {
  const sideOpen = ref(true)
  const roomy = ref(true)
  const notice = ref('')
  const scroller = ref<HTMLElement | null>(null)

  /** Cleared first, so the same words twice in a row are still read out. */
  const announce = (text: string) => { notice.value = ''; nextTick(() => { notice.value = text }) }
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const toTop = () => nextTick(() => scroller.value?.scrollTo({ top: 0 }))
  const toEnd = (jump = false) => nextTick(() => scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: jump || still() ? 'instant' : 'smooth' }))

  function measure() {
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || DEFAULT_REM_PX
    const now = window.innerWidth / rem >= ROOMY_REM
    if (now !== roomy.value) { roomy.value = now; sideOpen.value = now }
  }
  // What floats over the page lines up with what scrolls under it, which the scroll bar makes narrower.
  watch(scroller, (page) => { if (page) document.documentElement.style.setProperty('--scrollbar', `${page.offsetWidth - page.clientWidth}px`) })
  const watcher = new MutationObserver(measure)
  onMounted(() => {
    measure()
    window.addEventListener('resize', measure)
    // Larger text leaves less room, just like a smaller window.
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  })
  onBeforeUnmount(() => { watcher.disconnect(); window.removeEventListener('resize', measure) })

  return { sideOpen, roomy, notice, scroller, announce, toTop, toEnd }
}
