<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import type { Graph } from '../../shared/api'
import { api } from '../api'
import { deck } from '../deck'
import { layOut } from '../web'

const props = defineProps<{ id: string }>()
const d = deck()
const DOTS = ['3rem', '1.75rem', '1rem']
const KINDS = ['here', 'near', 'far']
const STEPS = [1, 2] as const
const graph = ref<Graph | null>(null)
const missing = ref(false)
const web = computed(() => layOut(graph.value ?? { spots: [], lines: [] }))
const percent = (n: number) => `${n * 100}%`
watch(() => d.steps, async (steps) => {
  try {
    const found = await api.graph(props.id, steps)
    if (steps === d.steps) graph.value = found
  }
  catch { missing.value = true }
}, { immediate: true })
</script>

<template>
  <p v-if="missing || graph?.spots.length === 1" class="column py-4 quiet">No links on this page.</p>
  <div v-else-if="d.roomy" class="web">
    <svg aria-hidden="true"><line v-for="[a, b] in web.lines" :key="`${a.id}-${b.id}`" :x1="percent(a.x)" :y1="percent(a.y)" :x2="percent(b.x)" :y2="percent(b.y)" /></svg>
    <button v-for="n in web.spots" :key="n.id" type="button" :class="['web-dot', KINDS[n.step]]" :aria-label="n.step ? n.title : `${n.title}, open now`" :style="{ 'left': percent(n.x), 'top': `calc(${percent(n.y)} - ${DOTS[n.step]} / 2)`, '--dot': DOTS[n.step] }" @click="d.read(n)"><i /><span>{{ n.title }}</span></button>
  </div>
  <!-- Small screens and very large text get the same pages as a list. -->
  <div v-else class="column py-4 h-full overflow-y-auto"><ul class="rows"><li v-for="n in web.spots.slice(1)" :key="n.id"><button type="button" class="open" @click="d.read(n)"><span class="name">{{ n.title }}</span></button></li></ul></div>
  <div v-if="!missing" class="steps well" role="group" aria-label="How far"><UButton v-for="n in STEPS" :key="n" :variant="d.steps === n ? 'outline' : 'ghost'" :aria-pressed="d.steps === n" @click="d.steps = n">{{ n === 1 ? '1 step' : `${n} steps` }}</UButton></div>
</template>
