<script setup lang="ts">
import { kButton, kListItem, kPopup, kSearchbar } from 'konsta/vue'
import { computed, nextTick, ref, watch } from 'vue'
import PageView from '../shared/PageView.vue'
import Icon from '../shared/Icon.vue'
import Pieces from '../shared/Pieces.vue'
import { SHELVES } from '../shared/library'
import type { Result, Scope } from '../shared/search'
import { counts, search } from '../shared/search'

// Konsta has no search palette. Its popup has no dialog role, Escape or focus handling, so all of that is added here.
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ choose: [result: Result] }>()
const query = ref('')
const scope = ref<Scope>('all')
const at = ref(0)
const box = ref<HTMLElement>()
let back: HTMLElement | null = null
const scopes = computed(() => [{ id: 'all' as Scope, name: 'Everything', icon: '' }, ...SHELVES])
const tally = computed(() => counts(query.value))
const groups = computed(() => search(query.value, scope.value))
const flat = computed(() => groups.value.flatMap(g => g.results))
const active = computed(() => flat.value[at.value])
const domId = (r: Result) => `k-${r.key.replace(/\W/g, '-')}`
const input = () => box.value?.querySelector('input')

watch([query, scope], () => { at.value = 0 })
watch(active, (now) => {
  now ? input()?.setAttribute('aria-activedescendant', domId(now)) : input()?.removeAttribute('aria-activedescendant')
  nextTick(() => now && document.getElementById(domId(now))?.scrollIntoView?.({ block: 'nearest' }))
})
watch(open, (now) => {
  if (!now) { back?.focus(); return }
  back = document.activeElement as HTMLElement
  query.value = ''; scope.value = 'all'; at.value = 0
  nextTick(() => {
    const field = input()
    if (!field) return
    const wanted = { 'role': 'combobox', 'aria-label': 'Search everything', 'aria-expanded': 'true', 'aria-controls': 'k-found', 'aria-autocomplete': 'list' }
    Object.entries(wanted).forEach(([k, v]) => field.setAttribute(k, v))
    if (active.value) field.setAttribute('aria-activedescendant', domId(active.value))
    field.focus()
  })
})
function keys(event: KeyboardEvent) {
  const last = flat.value.length - 1
  const inField = event.target === input()
  if (event.key === 'Escape') { event.stopPropagation(); open.value = false }
  else if (inField && event.key === 'ArrowDown') { event.preventDefault(); at.value = at.value >= last ? 0 : at.value + 1 }
  else if (inField && event.key === 'ArrowUp') { event.preventDefault(); at.value = at.value <= 0 ? Math.max(last, 0) : at.value - 1 }
  else if (inField && event.key === 'Enter' && active.value) { event.preventDefault(); emit('choose', active.value) }
  else if (event.key === 'Tab') {
    const stops = [...box.value!.querySelectorAll<HTMLElement>('input, button')]
    const edge = event.shiftKey ? stops[0] : stops.at(-1)
    if (document.activeElement === edge) { event.preventDefault(); (event.shiftKey ? stops.at(-1) : stops[0])?.focus() }
  }
}
const ink = { primaryTextIos: 'text-(--ink)', secondaryTextIos: 'text-(--mute)', activeBgIos: '' }
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-30 bg-(--veil) [backdrop-filter:var(--veil-blur)]" @click="open = false" />
  <kPopup v-if="open" :opened="open" class="@container md:w-[56rem]! md:h-[36rem]! border border-(--line) [backdrop-filter:var(--blur)]" :backdrop="false" :colors="{ bg: 'bg-(--glass)' }">
    <div ref="box" role="dialog" aria-modal="true" aria-label="Search" class="grid h-full grid-rows-[auto_auto_minmax(0,1fr)] text-(--ink)" @keydown="keys">
      <div class="flex items-center gap-2 p-3"><kSearchbar class="flex-1" placeholder="Search everything" :value="query" :clear-button="false" @input="query = ($event.target as HTMLInputElement).value" /><kButton inline clear rounded large class="w-auto!" :colors="{ textIos: 'text-(--acc)' }" @click="open = false">Close</kButton></div>
      <div class="flex gap-1.5 overflow-x-auto px-4 pb-3" role="group" aria-label="Shelves"><kButton v-for="c in scopes" :key="c.id" inline rounded large :clear="scope !== c.id" class="w-auto! flex-none gap-1.5" :colors="{ textIos: 'text-(--ink)', fillBgIos: 'bg-(--ink)', fillTextIos: 'text-(--bg)' }" :aria-pressed="scope === c.id" @click="scope = c.id"><Icon v-if="c.icon" :name="c.icon" size="1.0625rem" />{{ c.name }} {{ tally[c.id] }}</kButton></div>
      <div class="grid min-h-0 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div id="k-found" class="overflow-y-auto pb-4" role="listbox" aria-label="Results">
          <div v-for="g in groups" :key="g.id" role="group" :aria-label="g.label">
            <div class="px-5 pt-3 text-sm font-medium text-(--mute)" aria-hidden="true">{{ g.label }}</div>
            
              <kListItem v-for="r in g.results" :id="domId(r)" :key="r.key" component="div" role="option" :aria-selected="r === active" :colors="ink" :after="r.note" :content-class="`mx-2 rounded-xl cursor-pointer ${r === active ? 'bg-(--tint)' : ''}`" @pointermove="at = flat.indexOf(r)" @click="emit('choose', r)">
                <template #media><Icon :name="r.icon" /></template><template #title><Pieces :pieces="r.pieces" /></template><template v-if="query && r.passage.length" #text><Pieces :pieces="r.passage" /></template>
              </kListItem>
          </div>
        </div>
        <aside class="hidden overflow-y-auto border-l border-(--line) p-6 text-[1.0625rem] @3xl:block" aria-label="Preview"><PageView v-if="active?.kind === 'page'" :id="active.id" compact /><Pieces v-else-if="active" :pieces="active.passage" /></aside>
      </div>
    </div>
  </kPopup>
</template>
