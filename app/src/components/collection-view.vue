<script setup lang="ts">
import { ref, watch } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import type { PageCard } from '../../shared/api'
import { api } from '../api'
import { deck } from '../deck'

const d = deck()
const id = d.at.collection!
const LETTERS = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
const TYPING_MS = 200
const letter = ref(LETTERS[0])
const typed = ref('')
const pages = ref<PageCard[]>([])
const next = ref<number | null>(0)
const loading = ref(false)
let asked = 0

const start = () => typed.value.trim() || (letter.value === LETTERS[0] ? '' : letter.value)
async function load(from: number) {
  const mine = ++asked
  loading.value = true
  const part = await api.list(id, start(), from)
  // A newer letter or word may have been picked while this loaded.
  if (mine !== asked) return
  pages.value = from ? [...pages.value, ...part.pages] : part.pages
  next.value = part.next
  loading.value = false
}
let typing: ReturnType<typeof setTimeout>
watch(letter, () => load(0), { immediate: true })
watch(typed, () => { clearTimeout(typing); typing = setTimeout(load, TYPING_MS, 0) })
</script>

<template>
  <div class="column">
    <div class="bar">
      <UInput v-model="typed" size="xl" placeholder="Title starts with" aria-label="Title starts with" />
      <span class="flex-1" />
      <UButton icon="i-lucide-shuffle" variant="outline" @click="d.surprise({ book: id })">Surprise me</UButton>
    </div>
    <div v-if="!typed.trim()" class="letters" role="group" aria-label="Letter"><UButton v-for="l in LETTERS" :key="l" :variant="letter === l ? 'solid' : 'ghost'" :aria-pressed="letter === l" @click="letter = l">{{ l }}</UButton></div>
    <ul v-if="pages.length" class="rows"><li v-for="p in pages" :key="p.id"><button type="button" class="open" @click="d.read(p)"><span class="name">{{ p.title }}</span></button></li></ul>
    <p v-else-if="!loading" class="quiet">No titles here.</p>
    <UButton v-if="next !== null && pages.length" variant="outline" class="mt-4" :disabled="loading" @click="load(next!)">Show more</UButton>
  </div>
</template>
