<script setup lang="ts">
import { nextTick, ref } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import type { LibraryPage } from '../../shared/api'
import { api } from '../api'
import { deck } from '../deck'
import { KIND } from '../shelves'
import { NO_VOICE } from '../speech'

const d = deck()
const asked = d.at.page!
const open = ref<LibraryPage | null>(null)
const missing = ref(false)
const body = ref<HTMLElement | null>(null)
/** Enough of a passage to tell it from the others on the page. */
const PASSAGE_START = 60
const bare = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Brings the cited passage into view and marks it. */
function showPassage() {
  const start = bare(asked.passage ?? '').slice(0, PASSAGE_START)
  const at = start && [...body.value?.querySelectorAll('p,li,tr,dd,dt,pre,blockquote,figcaption') ?? []].find(el => bare(el.textContent).includes(start))
  if (!at) return
  at.classList.add('cited')
  at.scrollIntoView({ block: 'center' })
}
async function load() {
  try {
    const page = await api.page(asked.id)
    // The address may have led on to another page, and its shelf is known now.
    if (d.at.page === asked) Object.assign(asked, { id: page.id, title: page.title, shelf: page.shelf, collection: page.collection })
    open.value = page
    nextTick(showPassage)
  }
  catch { missing.value = true }
}
load()
/** Links in a page are plain HTML, so one listener follows them all. */
function follow(event: MouseEvent) {
  const link = (event.target as Element).closest<HTMLElement>('a[data-page]')
  if (!link) return
  event.preventDefault()
  d.read({ id: link.dataset.page!, title: bare(link.textContent) })
}
const aloud = () => bare(`${open.value!.title}. ${body.value?.innerText ?? ''}`)
</script>

<template>
  <article class="article">
    <h2>{{ open?.title ?? asked.title }}</h2>
    <p v-if="missing" class="quiet">This page can't be opened.</p>
    <template v-else-if="open">
      <p class="shelf">{{ open.collection }}<template v-if="open.kind === 'community'">, {{ KIND.community.toLowerCase() }}</template></p>
      <div class="actions">
        <UButton v-if="open.html" :icon="d.talk.speaking === open.id ? 'i-lucide-square' : 'i-lucide-play'" :label="d.talk.speaking === open.id ? 'Stop' : 'Play'" @click="d.talk.play(open.id, aloud())" />
        <UButton :variant="d.isFavorite(open.id) ? 'soft' : 'ghost'" icon="i-lucide-star" label="Favorite" :aria-pressed="d.isFavorite(open.id)" @click="d.toggleFavorite({ kind: 'page', id: open.id, title: open.title, shelf: open.shelf })" />
        <UButton v-if="open.html && !open.file" icon="i-lucide-waypoints" label="Links" @click="d.go({ place: 'graph', page: asked })" />
        <UButton v-if="open.file" icon="i-lucide-book-text" label="Open the book" :href="open.file" target="_blank" />
        <span v-if="d.talk.voiceProblem === open.id" class="problem">{{ NO_VOICE }}</span>
      </div>
      <!-- The server has already taken out everything but plain text, tables, pictures and links. -->
      <div v-if="open.html" ref="body" class="prose-page" @click="follow" v-html="open.html" />
      <p v-else-if="!open.file" class="quiet">This kind of page can't be shown yet.</p>
    </template>
  </article>
</template>
