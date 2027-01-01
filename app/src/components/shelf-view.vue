<script setup lang="ts">
import { computed, ref } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import { deck } from '../deck'
import { KIND, shelf } from '../shelves'
import IconTile from './icon-tile.vue'

const d = deck()
const id = d.at.shelf!
const SORTS = ['A to Z', 'Most pages']
const sort = ref(SORTS[0])
const sorts = computed(() => SORTS.map(name => ({ label: name, type: 'checkbox' as const, checked: sort.value === name, onSelect: () => { sort.value = name } })))
const collections = computed(() => d.on(id).sort((a, b) => (sort.value === SORTS[0] ? a.title.localeCompare(b.title) : b.pages - a.pages)))
</script>

<template>
  <div class="wide shelf-page">
    <p v-if="!collections.length" class="quiet">Nothing on this shelf yet.</p>
    <template v-else>
      <div class="bar">
        <UButton icon="i-lucide-shuffle" variant="outline" @click="d.surprise({ shelf: id })">Surprise me</UButton>
        <span class="flex-1" />
        <UDropdownMenu :items="sorts" size="xl" :content="{ align: 'end' }"><UButton icon="i-lucide-arrow-up-down" :aria-label="`Sort: ${sort}`">{{ sort }}</UButton></UDropdownMenu>
      </div>
      <div class="cards">
        <button v-for="c in collections" :key="c.id" type="button" class="card" @click="d.go({ place: 'collection', collection: c.id })"><IconTile :name="shelf(id).icon" size="3rem" /><b>{{ c.title }}</b><span>{{ c.pages.toLocaleString() }} pages</span><small>{{ KIND[c.kind] }}</small></button>
      </div>
    </template>
  </div>
</template>
