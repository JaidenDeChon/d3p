<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UCommandPalette from '@nuxt/ui/components/CommandPalette.vue'
import UModal from '@nuxt/ui/components/Modal.vue'
import PageView from '../shared/PageView.vue'
import Pieces from '../shared/Pieces.vue'
import { SHELVES } from '../shared/library'
import type { Result, Scope } from '../shared/search'
import { counts, search } from '../shared/search'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ choose: [result: Result] }>()
const query = ref('')
const scope = ref<Scope>('all')
const lit = ref<Result>()
const scopes = computed(() => [{ id: 'all' as Scope, name: 'Everything', icon: '' }, ...SHELVES])
const tally = computed(() => counts(query.value))
const found = computed(() => search(query.value, scope.value))
const groups = computed(() => found.value.map(g => ({
  id: g.id, label: g.label, ignoreFilter: true,
  items: g.results.map(r => ({ label: r.title, icon: `i-lucide-${r.icon}`, key: r.key, result: r, onSelect: () => emit('choose', r) })),
})))
watch(open, (now) => { if (now) { query.value = ''; scope.value = 'all' } })
watch(found, (now) => { lit.value = now[0]?.results[0] }, { immediate: true })
const onHighlight = (payload: { value?: { result?: Result } } | undefined) => { if (payload?.value?.result) lit.value = payload.value.result }
</script>

<template>
  <UModal v-model:open="open" title="Search" description="Search every page and chat" :ui="{ content: 'glass @container bg-(--glass) [backdrop-filter:var(--blur)] max-w-4xl h-[36rem] rounded-[1.75rem] divide-y-0', overlay: 'bg-(--veil) [backdrop-filter:var(--veil-blur)]' }">
    <template #content>
      <UCommandPalette v-model:search-term="query" :groups="groups" placeholder="Search everything" :input="{ 'aria-label': 'Search everything' } as any" close size="xl" class="h-full" :ui="{ root: 'divide-y-0', input: '[&>input]:text-xl [&>input]:h-14', content: 'order-3 grid @3xl:grid-cols-[minmax(0,1fr)_19rem]', footer: 'order-2 p-0', item: 'text-[1.0625rem] py-2.5 px-3 before:rounded-xl', label: 'text-sm', viewport: 'divide-y-0 overflow-y-auto' }" @update:open="open = $event" @highlight="onHighlight">
        <template #item-label="{ item }"><Pieces :pieces="(item as any).result.pieces" /></template>
        <template #item-description="{ item }"><Pieces v-if="query" :pieces="(item as any).result.passage" /></template>
        <template #item-trailing="{ item }"><span class="text-sm text-muted">{{ (item as any).result.note }}</span></template>
        <template #footer>
          <div class="flex gap-0.5 overflow-x-auto px-4 py-2 border-b border-default" role="group" aria-label="Shelves">
            <UButton v-for="c in scopes" :key="c.id" size="lg" :color="'neutral'" :variant="scope === c.id ? 'solid' : 'ghost'" class="rounded-full shrink-0 px-2.5" :icon="c.icon ? `i-lucide-${c.icon}` : undefined" :aria-pressed="scope === c.id" @click="scope = c.id">{{ c.name }} {{ tally[c.id] }}</UButton>
          </div>
        </template>
      </UCommandPalette>
      <aside class="hidden @3xl:block absolute right-0 bottom-0 top-[7.75rem] w-[19rem] overflow-y-auto border-l border-default p-6 text-[1.0625rem]" aria-label="Preview"><PageView v-if="lit?.kind === 'page'" :id="lit.id" compact /><Pieces v-else-if="lit" :pieces="lit.passage" /></aside>
    </template>
  </UModal>
</template>
