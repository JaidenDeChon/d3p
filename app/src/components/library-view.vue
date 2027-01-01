<script setup lang="ts">
import type { ShelfId } from '../../shared/api'
import { deck } from '../deck'
import { SHELVES } from '../shelves'
import IconTile from './icon-tile.vue'

const d = deck()
const NAMED = 2
/** The first couple of collections, which say more than a count would. */
function holds(id: ShelfId) {
  const titles = d.on(id).map(c => c.title)
  const more = titles.length - NAMED
  return titles.length ? titles.slice(0, NAMED).join(', ') + (more > 0 ? `, ${more} more` : '') : 'Empty'
}
</script>

<template>
  <div class="wide shelves">
    <button v-for="x in SHELVES" :key="x.id" type="button" class="card shelf-card" @click="d.go({ place: 'shelf', shelf: x.id })"><IconTile :name="x.icon" size="3rem" /><b>{{ x.name }}</b><span>{{ holds(x.id) }}</span></button>
  </div>
</template>
