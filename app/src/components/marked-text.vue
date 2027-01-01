<script setup lang="ts">
import { computed } from 'vue'
import { split } from '../marks'

const props = defineProps<{ text: string, query: string }>()
const pieces = computed(() => split(props.text, props.query))
</script>

<template>
  <span><template v-for="(p, i) in pieces" :key="i"><mark v-if="p.hit">{{ p.text }}</mark><template v-else>{{ p.text }}</template></template></span>
</template>
