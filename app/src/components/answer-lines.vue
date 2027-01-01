<script setup lang="ts">
import { computed } from 'vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import type { Line } from '../../shared/answer'

/** `chips` turns a passage's number into the number of the source shown above the answer. */
const props = defineProps<{ lines: Line[], chips: Map<number, number> }>()
const numbered = computed(() => {
  let step = 0
  return props.lines.map(line => ({
    ...line,
    number: line.kind === 'step' ? ++step : 0,
    chips: [...new Set(line.cites.flatMap(n => props.chips.get(n) ?? []))],
  }))
})
</script>

<template>
  <div class="lines">
    <p v-for="(line, i) in numbered" :key="i" :class="line.kind">
      <b v-if="line.kind === 'step'">{{ line.number }}</b>
      <UIcon v-if="line.kind === 'warn'" name="i-lucide-triangle-alert" class="size-5" />
      <span><span v-if="line.kind === 'warn'" class="hidden-text">Warning: </span>{{ line.text }}<span v-for="n in line.chips" :key="n" class="cite"><span class="hidden-text">Source </span>{{ n }}</span></span>
    </p>
  </div>
</template>
