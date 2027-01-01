<script setup lang="ts">
import { computed } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import UNavigationMenu from '@nuxt/ui/components/NavigationMenu.vue'
import type { Place } from '../deck'
import { deck } from '../deck'

const d = deck()
const IN_LIBRARY: Place[] = ['library', 'shelf', 'collection', 'page', 'graph']
const nav = computed(() => [
  [
    { label: 'New chat', icon: 'i-lucide-plus', active: d.at.place === 'ask' && !d.talk.turns.length, onSelect: () => d.go({ place: 'ask' }) },
    { label: 'Library', icon: 'i-lucide-library', active: IN_LIBRARY.includes(d.at.place), onSelect: () => d.go({ place: 'library' }) },
    { label: 'Favorites', icon: 'i-lucide-star', active: d.at.place === 'favorites', onSelect: () => d.go({ place: 'favorites' }) },
  ],
  ...(d.me.chats.length ? [[{ label: 'Chats', type: 'label' as const }, ...d.me.chats.map(c => ({ label: c.title, active: d.at.place === 'ask' && d.talk.chat === c.id, onSelect: () => d.go({ place: 'ask', chat: c.id }) }))]] : []),
])
const people = computed(() => [
  d.people.map(p => ({ label: p.name, color: p.color, slot: 'person' as const, locked: p.locked, type: 'checkbox' as const, checked: p.id === d.me.id, onSelect: () => d.pick(p) })),
  [{ label: 'Add a person', icon: 'i-lucide-user-plus', class: 'ps-3!', onSelect: () => { d.adding = true } }],
])
</script>

<template>
  <div class="side glass" :style="!d.roomy && d.sideOpen ? { transform: 'none', visibility: 'visible' } : undefined">
    <UDropdownMenu :items="people" size="xl" :content="{ align: 'start' }" :ui="{ content: 'w-(--reka-dropdown-menu-trigger-width)' }">
      <UButton block trailing-icon="i-lucide-chevron-down" class="justify-start mb-1" :aria-label="`Profile: ${d.me.name}`"><span class="face" aria-hidden="true" :style="{ background: d.me.color }">{{ d.me.name[0] }}</span><span class="flex-1 text-left truncate">{{ d.me.name }}</span></UButton>
      <template #person-leading="{ item }"><span class="face" aria-hidden="true" :style="{ background: (item as any).color }">{{ (item as any).label[0] }}</span></template>
      <template #person-label="{ item }">{{ (item as any).label }}<span v-if="(item as any).locked" class="text-muted font-normal"> PIN</span></template>
    </UDropdownMenu>
    <div class="flex-1 min-h-0 overflow-y-auto"><UNavigationMenu orientation="vertical" color="neutral" aria-label="Main" :items="nav" :ui="{ link: 'text-base min-h-11 px-4 gap-3 rounded-(--r-in) before:rounded-(--r-in)', separator: 'hidden', label: 'text-sm mt-3 px-4' }" /></div>
  </div>
</template>

<style>
.face { display: inline-grid; place-items: center; flex: none; width: 1.75rem; height: 1.75rem; border-radius: 50%; color: #fff; font-size: .9375rem; font-weight: 600 }
</style>
