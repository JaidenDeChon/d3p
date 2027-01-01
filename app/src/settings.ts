import { computed, reactive, watch } from 'vue'

export const THEMES = [
  { id: 'light', name: 'Light' }, { id: 'sepia', name: 'Sepia' }, { id: 'dark', name: 'Dark' }, { id: 'oled', name: 'OLED' },
  { id: 'contrast-light', name: 'High contrast light' }, { id: 'contrast-dark', name: 'High contrast dark' },
] as const
export const SIZES = [{ id: '100', name: '100%' }, { id: '125', name: '125%' }, { id: '150', name: '150%' }, { id: '200', name: '200%' }] as const
export const FINISHES = [{ id: 'auto', name: 'Glass auto' }, { id: 'glass', name: 'Glass on' }, { id: 'simple', name: 'Glass off' }] as const

export interface Settings { theme: string, size: string, finish: string }
const DARK = new Set(['dark', 'oled', 'contrast-dark'])
/** Slower than about 25 frames a second counts as not keeping up. */
const SLOW_FRAME_MS = 40
const FRAMES_TIMED = 45
const FEW_CORES = 2
const KEY = 'settings'

function remembered(): Partial<Settings> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  catch { return {} }
}
const wantsDark = globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches
const wantsContrast = globalThis.matchMedia?.('(prefers-contrast: more)').matches
const firstTheme = `${wantsContrast ? 'contrast-' : ''}${wantsDark ? 'dark' : 'light'}`

export const settings = reactive<Settings>({ theme: firstTheme, size: '100', finish: 'auto', ...remembered() })
const machine = reactive({ slow: false })

function weakMachine() {
  const clear = globalThis.matchMedia?.('(prefers-reduced-transparency: reduce)').matches
  const canBlur = globalThis.CSS?.supports?.('backdrop-filter', 'blur(1px)') || globalThis.CSS?.supports?.('-webkit-backdrop-filter', 'blur(1px)')
  return clear || !canBlur || (navigator.hardwareConcurrency ?? FEW_CORES + 1) <= FEW_CORES
}

/** Times real frames once the page has settled. A computer that can't keep up gets the simple look. */
function timeFrames() {
  const times: number[] = []
  let last = performance.now()
  const step = (now: number) => {
    times.push(now - last)
    last = now
    if (times.length < FRAMES_TIMED) requestAnimationFrame(step)
    else machine.slow = machine.slow || times.sort((a, b) => a - b)[Math.floor(times.length / 2)] > SLOW_FRAME_MS
  }
  requestAnimationFrame(step)
}

export const isDark = computed(() => DARK.has(settings.theme))
export const isFlat = computed(() => settings.theme.startsWith('contrast') || settings.finish === 'simple' || (settings.finish === 'auto' && machine.slow))

export function startSettings() {
  machine.slow = Boolean(weakMachine())
  timeFrames()
  const root = document.documentElement
  watch([() => ({ ...settings }), isFlat], () => {
    root.dataset.theme = settings.theme
    root.dataset.finish = isFlat.value ? 'simple' : 'glass'
    root.classList.toggle('dark', isDark.value)
    root.style.fontSize = `${settings.size}%`
    try { localStorage.setItem(KEY, JSON.stringify(settings)) }
    catch { /* private windows may refuse; the settings still work until the page closes */ }
  }, { immediate: true, deep: true })
}
