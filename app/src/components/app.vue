<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide, ref } from 'vue'
import UApp from '@nuxt/ui/components/App.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UKbd from '@nuxt/ui/components/Kbd.vue'
import { DECK, useDeck } from '../deck'
import { QUICK_STARTS } from '../shelves'
import { SEARCH_KEYS } from '../shortcut'
import ArticleView from './article-view.vue'
import AskBox from './ask-box.vue'
import CollectionView from './collection-view.vue'
import FavoritesView from './favorites-view.vue'
import FootBar from './foot-bar.vue'
import GraphView from './graph-view.vue'
import IconTile from './icon-tile.vue'
import LibraryView from './library-view.vue'
import PeopleModals from './people-modals.vue'
import SearchPalette from './search-palette.vue'
import ShelfView from './shelf-view.vue'
import SideBar from './side-bar.vue'
import ThemeMenu from './theme-menu.vue'
import TurnView from './turn-view.vue'

const d = useDeck()
provide(DECK, d)
const ready = ref(false)
const broken = ref(false)

/** Holds a leaving page where it was, so what you pressed can finish moving while the next page fades in. */
function pin(page: Element) {
  const { top, left, width, height } = page.getBoundingClientRect()
  Object.assign((page as HTMLElement).style, { position: 'fixed', top: `${top}px`, left: `${left}px`, width: `${width}px`, height: `${height}px`, margin: '0' })
  page.setAttribute('inert', '')
}
function keys(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    d.searching = !d.searching
  }
  if (event.key === 'Escape' && !d.roomy && d.sideOpen && !d.searching) d.sideOpen = false
}
async function start() {
  broken.value = false
  try {
    await d.start()
    ready.value = true
  }
  catch { broken.value = true }
}
onMounted(() => { window.addEventListener('keydown', keys); start() })
onBeforeUnmount(() => window.removeEventListener('keydown', keys))
</script>

<template>
  <UApp>
    <div v-if="broken" class="stuck" role="alert"><p>The app isn't running.</p><UButton color="primary" variant="solid" @click="start">Try again</UButton></div>
    <div v-else-if="ready" class="shell" :class="{ closed: !d.sideOpen || !d.roomy, snug: !d.roomy }">
      <a class="skip" href="#content">Skip to content</a>
      <header class="top">
        <div class="lead">
          <UButton icon="i-lucide-panel-left" class="glass" aria-label="Sidebar" :aria-expanded="d.sideOpen" @click="d.sideOpen = !d.sideOpen" />
          <UButton v-if="d.trail.length" icon="i-lucide-arrow-left" class="glass" aria-label="Back" @click="d.back()" />
          <nav class="crumbs" aria-label="Breadcrumbs">
            <ol>
              <li v-for="(c, i) in d.crumbs" :key="i" :class="{ here: !c.go }">
                <a v-if="c.go" href="#content" @click.prevent="c.go()"><span>{{ c.label }}</span></a>
                <h1 v-else aria-current="page">{{ c.label }}</h1>
              </li>
            </ol>
          </nav>
        </div>
        <UButton icon="i-lucide-search" class="glass find" aria-label="Search" aria-keyshortcuts="Control+K Meta+K" @click="d.look()">
          <span>Search</span><template #trailing><UKbd aria-hidden="true">{{ SEARCH_KEYS }}</UKbd></template>
        </UButton>
        <ThemeMenu />
      </header>
      <div v-if="!d.roomy && d.sideOpen" class="away" @click="d.sideOpen = false" />
      <SideBar />
      <main id="content" :ref="(el) => { d.scroller = el as HTMLElement }" class="scroll" :class="{ bare: d.at.place === 'ask' && !d.talk.turns.length, graph: d.at.place === 'graph', middle: d.at.place === 'library' }" tabindex="-1">
        <Transition name="page" @before-leave="pin">
          <LibraryView v-if="d.at.place === 'library'" />
          <ShelfView v-else-if="d.at.place === 'shelf'" :key="d.at.shelf!" />
          <CollectionView v-else-if="d.at.place === 'collection'" :key="d.at.collection!" />
          <FavoritesView v-else-if="d.at.place === 'favorites'" />
          <div v-else-if="d.at.place === 'graph'" :key="`graph-${d.at.page!.id}`" class="h-full"><GraphView :id="d.at.page!.id" /></div>
          <div v-else-if="d.at.place === 'page'" :key="d.at.page!.id" class="column"><ArticleView /></div>
          <div v-else-if="!d.talk.turns.length" key="home" class="column starts-here">
            <AskBox autofocus />
            <div class="starts">
              <UButton v-for="q in QUICK_STARTS" :key="q.label" variant="outline" @click="d.ask(q.question)"><IconTile :name="q.icon" />{{ q.label }}</UButton>
            </div>
          </div>
          <div v-else key="chat" class="column"><TurnView v-for="(t, i) in d.talk.turns" :key="`${d.talk.chat}-${i}`" :turn="t" /></div>
        </Transition>
      </main>
      <section v-if="d.at.place === 'page' || (d.at.place === 'ask' && d.talk.turns.length)" class="dock" aria-label="Ask"><div class="column"><AskBox /></div></section>
      <FootBar />
      <SearchPalette />
      <PeopleModals />
      <div class="hidden-text" role="status">{{ d.notice }}</div>
    </div>
  </UApp>
</template>
