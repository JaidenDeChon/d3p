<script setup lang="ts">
import { computed } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UChatPrompt from '@nuxt/ui/components/ChatPrompt.vue'
import UChatPromptSubmit from '@nuxt/ui/components/ChatPromptSubmit.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import { AUTO, LIBRARY_ONLY, deck } from '../deck'

defineProps<{ autofocus?: boolean }>()
const d = deck()
const models = computed(() => [AUTO, ...d.device?.models ?? [], LIBRARY_ONLY].map(m => ({ label: m, type: 'checkbox' as const, checked: d.model === m, onSelect: () => { d.model = m } })))
</script>

<template>
  <UChatPrompt v-model="d.talk.draft" :autofocus="autofocus" variant="naked" placeholder="Ask anything" aria-label="Ask anything" class="glass box" :ui="{ root: 'p-0 before:hidden', base: 'text-[1.1875rem] ps-4 pe-2 py-2', body: 'items-center p-0', trailing: 'p-0 gap-1' }" @submit="d.ask(d.talk.draft)">
    <UDropdownMenu :items="models" size="xl" :content="{ align: 'end' }" @update:open="(open: boolean) => open && d.check()"><UButton trailing-icon="i-lucide-chevron-down" class="shrink-0" :aria-label="`Model: ${d.model}`"><span class="max-w-40 truncate">{{ d.model }}</span></UButton></UDropdownMenu>
    <UChatPromptSubmit color="primary" variant="solid" aria-label="Send" />
  </UChatPrompt>
</template>
