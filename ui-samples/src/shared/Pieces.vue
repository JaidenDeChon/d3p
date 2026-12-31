<script setup lang="ts">
import type { Piece } from './search'
defineProps<{ pieces: Piece[] }>()
</script>

<template>
  <span><template v-for="(p, i) in pieces" :key="i"><mark v-if="p.hit">{{ p.text }}</mark><template v-else>{{ p.text }}</template></template></span>
</template>
