<script setup lang="ts">
import type { Ref } from 'vue'
import { computed, nextTick, ref } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import type { Favorite } from '../../shared/api'
import { deck } from '../deck'
import { shelf } from '../shelves'
import IconTile from './icon-tile.vue'

const d = deck()
const SORTS = ['Newest', 'A to Z']
const FILTERS = ['Everything', 'Pages', 'Answers']
const sort = ref(SORTS[0])
const filter = ref(FILTERS[0])
const naming = ref(false)
const name = ref('')
const box = ref<HTMLElement | null>(null)
const menu = (names: string[], chosen: Ref<string>) => names.map(n => ({ label: n, type: 'checkbox' as const, checked: chosen.value === n, onSelect: () => { chosen.value = n } }))
const sorts = computed(() => menu(SORTS, sort))
const filters = computed(() => menu(FILTERS, filter))
const groups = computed(() => {
  const kept = d.me.favorites.filter(f => filter.value === FILTERS[0] || (f.kind === 'page') === (filter.value === FILTERS[1]))
  const sorted = sort.value === SORTS[1] ? [...kept].sort((a, b) => a.title.localeCompare(b.title)) : [...kept].reverse()
  return ['', ...d.me.folders].map(folder => ({ folder, items: sorted.filter(f => f.folder === folder) }))
})
const choices = (f: Favorite) => [
  ['', ...d.me.folders].map(folder => ({ label: folder || 'No folder', icon: folder ? 'i-lucide-folder' : 'i-lucide-minus', type: 'checkbox' as const, checked: f.folder === folder, onSelect: () => d.move(f, folder) })),
  [{ label: 'Remove', icon: 'i-lucide-x', onSelect: () => d.toggleFavorite(f) }],
]
function start() { naming.value = true; nextTick(() => box.value?.querySelector('input')?.focus()) }
function save() {
  d.addFolder(name.value.trim())
  name.value = ''
  naming.value = false
}
</script>

<template>
  <div class="column">
    <div class="bar">
      <form v-if="naming" ref="box" class="flex gap-2" @submit.prevent="save" @keydown.esc.stop="naming = false"><UInput v-model="name" size="xl" placeholder="Folder name" aria-label="Folder name" :ui="{ base: 'min-h-11' }" /><UButton type="submit" color="primary" variant="solid">Save</UButton></form>
      <UButton v-else icon="i-lucide-folder-plus" class="-ms-3" @click="start">New folder</UButton>
      <div class="ms-auto flex gap-(--pad)">
        <UDropdownMenu :items="sorts" size="xl" :content="{ align: 'end' }"><UButton icon="i-lucide-arrow-up-down" :aria-label="`Sort: ${sort}`">{{ sort }}</UButton></UDropdownMenu>
        <UDropdownMenu :items="filters" size="xl" :content="{ align: 'end' }"><UButton icon="i-lucide-list-filter" :aria-label="`Show: ${filter}`">{{ filter }}</UButton></UDropdownMenu>
      </div>
    </div>
    <template v-for="g in groups" :key="g.folder">
      <h2 v-if="g.folder" class="folder">{{ g.folder }}</h2>
      <ul v-if="g.items.length" class="rows">
        <li v-for="f in g.items" :key="f.id">
          <button type="button" class="open" @click="d.openFavorite(f)"><IconTile :name="f.shelf ? shelf(f.shelf).icon : 'message-circle'" /><span class="name">{{ f.title }}</span><span class="kind">{{ f.shelf ? shelf(f.shelf).name : 'Answer' }}</span></button>
          <UDropdownMenu :items="choices(f)" size="xl" :content="{ align: 'end' }"><UButton icon="i-lucide-ellipsis" :aria-label="`Move ${f.title}`" /></UDropdownMenu>
        </li>
      </ul>
      <p v-else-if="g.folder" class="quiet px-3 py-2">Empty</p>
    </template>
    <p v-if="!d.me.favorites.length" class="quiet">No favorites yet.</p>
  </div>
</template>
