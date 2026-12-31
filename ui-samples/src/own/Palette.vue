<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../shared/Icon.vue'
import PageView from '../shared/PageView.vue'
import Pieces from '../shared/Pieces.vue'
import { SHELVES } from '../shared/library'
import type { Result, Scope } from '../shared/search'
import { counts, search } from '../shared/search'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ choose: [result: Result] }>()
const box = ref<HTMLDialogElement>()
const field = ref<HTMLInputElement>()
const query = ref('')
const scope = ref<Scope>('all')
const at = ref(0)

const scopes = computed(() => [{ id: 'all' as Scope, name: 'Everything', icon: '' }, ...SHELVES])
const tally = computed(() => counts(query.value))
const groups = computed(() => search(query.value, scope.value))
const flat = computed(() => groups.value.flatMap(g => g.results))
const active = computed(() => flat.value[at.value])
const optionId = (r: Result) => `found-${r.key.replace(/\W/g, '-')}`

watch([query, scope], () => { at.value = 0 })
watch(at, () => nextTick(() => active.value && document.getElementById(optionId(active.value))?.scrollIntoView?.({ block: 'nearest' })))
watch(open, (now) => {
  if (now) { query.value = ''; scope.value = 'all'; at.value = 0; box.value?.showModal(); field.value?.focus() }
  else if (box.value?.open) box.value.close()
})
function move(event: KeyboardEvent) {
  const last = flat.value.length - 1
  const to: Record<string, number> = { ArrowDown: at.value >= last ? 0 : at.value + 1, ArrowUp: at.value <= 0 ? last : at.value - 1 }
  if (event.key in to) { event.preventDefault(); at.value = Math.max(to[event.key], 0) }
  else if (event.key === 'Enter' && active.value) { event.preventDefault(); emit('choose', active.value) }
}
</script>

<template>
  <dialog ref="box" class="palette glass" aria-label="Search" @close="open = false" @click="$event.target === box && (open = false)">
    <div class="field">
      <Icon name="search" />
      <input ref="field" v-model="query" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="found" :aria-activedescendant="active ? optionId(active) : undefined" aria-label="Search everything" placeholder="Search everything" autocomplete="off" spellcheck="false" @keydown="move">
      <button class="icon-button" type="button" aria-label="Close" @click="open = false"><Icon name="x" /></button>
    </div>
    <div class="scopes" role="group" aria-label="Shelves">
      <button v-for="c in scopes" :key="c.id" class="scope" type="button" :aria-pressed="scope === c.id" @click="scope = c.id; field?.focus()"><Icon v-if="c.icon" :name="c.icon" size="1.0625rem" />{{ c.name }} <b>{{ tally[c.id] }}</b></button>
    </div>
    <div class="found">
      <div id="found" class="list" role="listbox" aria-label="Results" tabindex="-1">
        <div v-for="g in groups" :key="g.id" role="group" :aria-labelledby="`group-${g.id}`">
          <h2 :id="`group-${g.id}`" role="presentation">{{ g.label }}</h2>
          <div v-for="r in g.results" :id="optionId(r)" :key="r.key" class="option" role="option" :aria-selected="r === active" @pointermove="at = flat.indexOf(r)" @click="emit('choose', r)">
            <Icon :name="r.icon" /><Pieces :pieces="r.pieces" /><small>{{ r.note }}</small>
            <Pieces v-if="query && r.passage.length" class="passage" :pieces="r.passage" />
          </div>
        </div>
      </div>
      <aside class="side-view" aria-label="Preview" tabindex="0"><PageView v-if="active?.kind === 'page'" :id="active.id" compact /><Pieces v-else-if="active" :pieces="active.passage" /></aside>
    </div>
  </dialog>
</template>
