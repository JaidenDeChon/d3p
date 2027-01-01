<script setup lang="ts">
import UIcon from '@nuxt/ui/components/Icon.vue'

withDefaults(defineProps<{ name: string, size?: string, color?: string }>(), { size: '2rem' })
const COLORS: Record<string, string> = { 'droplet': '#1f6fd6', 'first-aid': 'var(--aid)', 'soup': '#b35309', 'flame': '#cf3d17', 'tent': '#0f766e', 'wrench': '#586273', 'heart-pulse': '#c92f5f', 'book-open': '#2b63d9', 'graduation-cap': '#5650c7', 'flask-conical': '#8440bf', 'book-text': '#845530', 'star': '#96680a' }
const PLAIN = '#586273'
</script>

<template>
  <span class="tile" aria-hidden="true" :style="{ '--tile': color ?? COLORS[name] ?? PLAIN, 'width': size, 'height': size }">
    <!-- First aid is the white cross on green, always beside the words. -->
    <svg v-if="name === 'first-aid'" viewBox="0 0 24 24" width="70%"><path d="M9.5 5.5h5v4h4v5h-4v4h-5v-4h-4v-5h4z" fill="currentColor" /></svg>
    <UIcon v-else :name="`i-lucide-${name}`" class="size-[56%]" />
  </span>
</template>
