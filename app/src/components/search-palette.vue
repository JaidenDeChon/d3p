<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UCommandPalette from '@nuxt/ui/components/CommandPalette.vue'
import UModal from '@nuxt/ui/components/Modal.vue'
import type { ShelfId } from '../../shared/api'
import { deck } from '../deck'
import { useLookup } from '../lookup'
import { KIND, SHELVES, shelf } from '../shelves'
import IconTile from './icon-tile.vue'
import MarkedText from './marked-text.vue'

interface Row { key: string, title: string, icon: string, note: string, passage: string, /** What the panel shows, when it isn't the passage. */ preview?: string, from: string, open: () => void }

const d = deck()
const MOST_KEPT = 3
const query = ref('')
const scope = ref<ShelfId | 'all'>('all')
const lit = ref<Row>()
const scopes = [{ id: 'all' as const, name: 'Everything', icon: '' }, ...SHELVES]
const { titles, hits, looking } = useLookup(query, computed(() => (scope.value === 'all' ? undefined : scope.value)))

const has = (title: string) => title.toLowerCase().includes(query.value.trim().toLowerCase())
/** Pages by title, pages by what they say, then favorites and chats. */
const groups = computed(() => {
  const pages = titles.value.map((p): Row => ({ key: p.id, title: p.title, icon: shelf(p.shelf).icon, note: KIND[p.kind], passage: '', preview: hits.value.find(h => h.id === p.id)?.passage, from: p.collection, open: () => d.read(p) }))
  const passages = hits.value.map((p, i): Row => ({ key: `${p.id}-${i}`, title: p.title, icon: shelf(p.shelf).icon, note: KIND[p.kind], passage: p.passage, from: p.heading, open: () => d.read(p) }))
  const own = scope.value === 'all'
  const favorites = own ? d.me.favorites.filter(f => has(f.title)).slice(0, MOST_KEPT).map((f): Row => ({ key: `kept-${f.id}`, title: f.title, icon: 'star', note: '', passage: '', from: '', open: () => d.openFavorite(f) })) : []
  const chats = own ? d.me.chats.filter(c => has(c.title)).slice(0, MOST_KEPT).map((c): Row => ({ key: `chat-${c.id}`, title: c.title, icon: 'message-circle', note: '', passage: '', from: '', open: () => d.go({ place: 'ask', chat: c.id }) })) : []
  return [
    { id: 'titles', label: 'Pages', rows: pages }, { id: 'passages', label: 'Inside pages', rows: passages },
    { id: 'favorites', label: 'Favorites', rows: favorites }, { id: 'chats', label: 'Chats', rows: chats },
  ].filter(g => g.rows.length).map(({ id, label, rows }) => ({ id, label, ignoreFilter: true, items: rows.map(row => ({ label: row.title, key: row.key, row, onSelect: () => choose(row) })) }))
})
function choose(row: Row) { d.searching = false; row.open() }
watch(() => d.searching, (open) => { if (open) { query.value = d.startQuery; scope.value = 'all' } })
watch(groups, (now) => { lit.value = now[0]?.items[0].row })
const onHighlight = (now: { value: object } | undefined) => { lit.value = (now?.value as { row?: Row } | undefined)?.row ?? lit.value }
</script>

<template>
  <UModal v-model:open="d.searching" title="Search" description="Search every page and chat" :ui="{ content: 'glass sheet @container max-w-4xl h-[38rem] divide-y-0', overlay: 'bg-(--veil) [backdrop-filter:var(--veil-blur)]' }">
    <template #content>
      <UCommandPalette v-model:search-term="query" :groups="groups" placeholder="Search everything" :input="{ 'aria-label': 'Search everything' } as any" size="xl" class="h-full" :ui="{ root: 'divide-y-0 p-(--pad) gap-(--pad)', input: 'field me-[calc(2.75rem+var(--pad))] [&>input]:text-lg [&>input]:h-11', content: 'order-3 flex-1 min-h-0 grid grid-rows-[minmax(0,1fr)] @3xl:grid-cols-[minmax(0,1fr)_19rem]', footer: 'order-2 p-0', group: 'p-0 pb-(--pad)', item: 'items-center text-[1.0625rem] gap-3 p-2 pe-4 rounded-(--r-in) before:rounded-(--r-in)', label: 'text-sm px-4 py-2', viewport: 'divide-y-0 overflow-y-auto' }" @highlight="onHighlight">
        <template #item-leading="{ item }"><IconTile :name="(item as any).row.icon" /></template>
        <template #item-label="{ item }"><MarkedText :text="(item as any).row.title" :query="query" /></template>
        <template #item-description="{ item }"><MarkedText v-if="(item as any).row.passage" :text="(item as any).row.passage" :query="query" /></template>
        <template #item-trailing="{ item }"><span class="text-sm text-muted">{{ (item as any).row.note }}</span></template>
        <template #empty>{{ query.trim() ? looking ? 'Searching' : 'Nothing found' : '' }}</template>
        <template #footer>
          <div class="chips overflow-x-auto" role="group" aria-label="Shelves">
            <UButton v-for="c in scopes" :key="c.id" :variant="scope === c.id ? 'solid' : 'ghost'" class="shrink-0" :icon="c.icon ? `i-lucide-${c.icon}` : undefined" :aria-pressed="scope === c.id" @click="scope = c.id">{{ c.name }}</UButton>
          </div>
        </template>
      </UCommandPalette>
      <UButton icon="i-lucide-x" class="absolute top-(--pad) right-(--pad)" aria-label="Close search" @click="d.searching = false" />
      <aside class="beside hidden @3xl:block" aria-label="Preview">
        <div v-if="lit" class="preview"><h3>{{ lit.title }}</h3><p v-if="lit.from" class="shelf">{{ lit.from }}</p><p v-if="lit.preview ?? lit.passage"><MarkedText :text="lit.preview ?? lit.passage" :query="query" /></p></div>
      </aside>
    </template>
  </UModal>
</template>
