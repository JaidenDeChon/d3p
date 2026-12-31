<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'
import type { Turn } from './useSample'

const props = defineProps<{ turn: Turn }>()
/** Shows as many words as have been written so far. */
const lines = computed(() => {
  let left = props.turn.shown
  let step = 0
  return props.turn.answer.lines.map((line) => {
    const words = line.text.split(' ')
    const text = words.slice(0, Math.max(left, 0)).join(' ')
    const whole = left >= words.length
    left -= words.length
    return { ...line, text, whole, number: line.kind === 'step' ? ++step : 0 }
  }).filter(line => line.text)
})
</script>

<template>
  <div class="lines">
    <p v-for="(line, i) in lines" :key="i" :class="line.kind">
      <b v-if="line.kind === 'step'">{{ line.number }}</b>
      <Icon v-if="line.kind === 'warn'" name="warn" />
      <span><span v-if="line.kind === 'warn'" class="hidden-text">Warning: </span>{{ line.text }}<template v-if="line.whole"><span v-for="n in line.cite" :key="n" class="cite"><span class="hidden-text">Source </span>{{ n }}</span></template></span>
    </p>
  </div>
</template>
