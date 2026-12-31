<script setup lang="ts">
import Icon from './Icon.vue'
import { FINISHES, SIZES, THEMES, settings } from './settings'
</script>

<template>
  <footer class="foot">
    <span><Icon name="battery" size="1.125rem" />74%, 6 h left</span>
    <span><Icon name="drive" size="1rem" />820 GB free</span>
    <span class="gap" />
    <select v-model="settings.size" aria-label="Text size"><option v-for="s in SIZES" :key="s.id" :value="s.id">{{ s.name }}</option></select>
    <select v-model="settings.finish" aria-label="Glass"><option v-for="f in FINISHES" :key="f.id" :value="f.id">{{ f.name }}</option></select>
    <select v-model="settings.theme" aria-label="Theme"><option v-for="t in THEMES" :key="t.id" :value="t.id">{{ t.name }}</option></select>
  </footer>
</template>
