<script setup lang="ts">
import { computed } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import { FINISHES, THEMES, isDark, settings } from '../settings'

const SWATCHES: Record<string, string> = { 'light': '#ffffff', 'sepia': '#f6ecda', 'dark': '#2a2e35', 'oled': '#000000', 'contrast-light': 'linear-gradient(90deg,#fff 50%,#000 50%)', 'contrast-dark': 'linear-gradient(90deg,#000 50%,#ffd60a 50%)' }
const themes = computed(() => [
  THEMES.map(t => ({ label: t.name, slot: 'theme' as const, swatch: SWATCHES[t.id], type: 'checkbox' as const, checked: settings.theme === t.id, onSelect: () => { settings.theme = t.id } })),
  FINISHES.map(f => ({ label: f.name, type: 'checkbox' as const, checked: settings.finish === f.id, onSelect: () => { settings.finish = f.id } })),
])
</script>

<template>
  <UDropdownMenu :items="themes" size="xl" :content="{ align: 'end' }">
    <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" class="glass" aria-label="Theme" />
    <template #theme-leading="{ item }"><span class="swatch" :style="{ background: (item as any).swatch }" /></template>
  </UDropdownMenu>
</template>
