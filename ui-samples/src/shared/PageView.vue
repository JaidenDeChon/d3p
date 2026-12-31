<script setup lang="ts">
import { computed } from 'vue'
import { page, shelf } from './library'
const props = defineProps<{ id: string, compact?: boolean }>()
const open = computed(() => page(props.id))
</script>

<template>
  <div v-if="compact" class="preview">
    <h3>{{ open.title }}</h3>
    <p class="shelf">{{ shelf(open.shelf).name }}</p>
    <p v-for="line in open.body.slice(0, 2)" :key="line">{{ line }}</p>
  </div>
  <article v-else class="article">
    <h2>{{ open.title }}</h2>
    <p class="shelf">{{ shelf(open.shelf).name }}</p>
    <p v-for="line in open.body" :key="line">{{ line }}</p>
  </article>
</template>
