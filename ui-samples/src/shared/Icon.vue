<script setup lang="ts">
import { ArrowUp, BatteryMedium, BookOpen, BookText, Check, CircleX, Copy, Droplet, Flame, GraduationCap, HardDrive, HeartPulse, Library, MessageCircle, PanelLeft, Play, Plus, Search, Soup, Square, Star, Tent, TriangleAlert, Wrench, X } from '@lucide/vue'
defineProps<{ name: string, size?: string }>()
const icons: Record<string, unknown> = { 'arrow-up': ArrowUp, 'battery': BatteryMedium, 'book-open': BookOpen, 'book-text': BookText, 'check': Check, 'clear': CircleX, 'copy': Copy, 'droplet': Droplet, 'flame': Flame, 'graduation-cap': GraduationCap, 'drive': HardDrive, 'heart-pulse': HeartPulse, 'library': Library, 'message-circle': MessageCircle, 'panel': PanelLeft, 'play': Play, 'plus': Plus, 'search': Search, 'soup': Soup, 'stop': Square, 'star': Star, 'tent': Tent, 'warn': TriangleAlert, 'wrench': Wrench, 'x': X }
</script>

<template>
  <!-- First aid is the white cross on green, always beside the words. -->
  <svg v-if="name === 'first-aid'" aria-hidden="true" viewBox="0 0 24 24" :style="{ width: size ?? '1.25rem', height: size ?? '1.25rem', flex: 'none' }">
    <rect x="1" y="1" width="22" height="22" rx="5" fill="var(--aid)" stroke="var(--aid-ink)" stroke-width="1" />
    <path d="M9.5 5.5h5v4h4v5h-4v4h-5v-4h-4v-5h4z" fill="var(--aid-ink)" />
  </svg>
  <component :is="icons[name]" v-else aria-hidden="true" :style="{ width: size ?? '1.25rem', height: size ?? '1.25rem', flex: 'none' }" />
</template>
