<script setup lang="ts">
import { computed } from 'vue'
import UApp from '@nuxt/ui/components/App.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UChatMessage from '@nuxt/ui/components/ChatMessage.vue'
import UChatPrompt from '@nuxt/ui/components/ChatPrompt.vue'
import UChatPromptSubmit from '@nuxt/ui/components/ChatPromptSubmit.vue'
import UKbd from '@nuxt/ui/components/Kbd.vue'
import UNavigationMenu from '@nuxt/ui/components/NavigationMenu.vue'
import AnswerLines from '../shared/AnswerLines.vue'
import BoilPicture from '../shared/BoilPicture.vue'
import Icon from '../shared/Icon.vue'
import PageView from '../shared/PageView.vue'
import StatusBar from '../shared/StatusBar.vue'
import { CHATS, QUICK_STARTS, answer, page } from '../shared/library'
import { SEARCH_KEYS } from '../shared/shortcut'
import { useSample } from '../shared/useSample'
import Palette from './Palette.vue'

const s = useSample()
const nav = computed(() => [
  [
    { label: 'New chat', icon: 'i-lucide-plus', active: !s.turns.length && !s.openPage, onSelect: () => s.newChat() },
    { label: 'Library', icon: 'i-lucide-library', onSelect: () => { s.searching = true } },
  ],
  ...(s.saved.length ? [[{ label: 'Favorites', type: 'label' as const }, ...s.saved.map(q => ({ label: q, icon: 'i-lucide-star', onSelect: () => s.ask(q) }))]] : []),
  [{ label: 'Chats', type: 'label' as const }, ...CHATS.map(c => ({ label: c.title, active: s.chat === c.id && !s.openPage, onSelect: () => s.openChat(c.id) }))],
])
const parts = (text: string) => [{ type: 'text' as const, text }]
const promptBox = 'glass rounded-[2rem] px-2 py-1.5 has-[textarea:focus]:outline-3 has-[textarea:focus]:outline-(--acc)'
const prompt = { base: 'text-[1.1875rem] px-4 py-2.5', body: 'items-center', trailing: 'pe-1' }
</script>

<template>
  <UApp>
    <div class="shell" :class="{ closed: !s.sideOpen || !s.roomy }">
      <a class="skip" href="#content">Skip to content</a>
      <header class="top">
        <UButton icon="i-lucide-panel-left" size="xl" color="neutral" variant="ghost" class="rounded-full" aria-label="Sidebar" :aria-expanded="s.sideOpen" @click="s.sideOpen = !s.sideOpen" />
        <h1>{{ s.title }}</h1>
        <UButton icon="i-lucide-search" size="xl" color="neutral" variant="ghost" class="glass rounded-full" aria-keyshortcuts="Control+K Meta+K" @click="s.searching = true">Search<template #trailing><UKbd aria-hidden="true">{{ SEARCH_KEYS }}</UKbd></template></UButton>
      </header>

      <div class="side glass" :style="!s.roomy && s.sideOpen ? { transform: 'none', visibility: 'visible' } : undefined">
        <UNavigationMenu orientation="vertical" color="neutral" aria-label="Main" :items="nav" :ui="{ link: 'text-base py-2.5 px-3 before:rounded-xl', separator: 'hidden', label: 'text-sm mt-3' }" />
      </div>

      <main id="content" :ref="(el) => { s.scroller = el as HTMLElement }" class="scroll" :class="{ bare: !s.turns.length && !s.openPage }" tabindex="-1">
        <div class="column">
          <PageView v-if="s.openPage" :id="s.openPage" />
          <template v-else-if="!s.turns.length">
            <UChatPrompt v-model="s.draft" variant="naked" placeholder="Ask anything" aria-label="Ask anything" :class="promptBox" :ui="prompt" @submit="s.ask(s.draft)"><UChatPromptSubmit class="rounded-full" size="xl" aria-label="Send" /></UChatPrompt>
            <div class="starts"><UButton v-for="q in QUICK_STARTS" :key="q.label" size="xl" color="neutral" variant="outline" class="rounded-full" @click="s.ask(answer(q.answer).question)"><Icon :name="q.icon" />{{ q.label }}</UButton></div>
          </template>
          <section v-for="t in s.turns" v-else :key="t.id" class="turn" :aria-label="t.question">
            <UChatMessage :id="`${t.id}-q`" role="user" side="right" variant="soft" :parts="parts(t.question)" :ui="{ content: 'text-lg font-medium rounded-3xl' }" />
            <UChatMessage :id="t.id" role="assistant" side="left" variant="naked" :parts="parts('')" :ui="{ content: 'w-full', body: 'w-full', actions: 'static opacity-100' }">
              <template #content>
                <div class="flex flex-col gap-4">
                  <div v-if="t.answer.sources.length" class="sources"><UButton v-for="(id, i) in t.answer.sources" :key="id" icon="i-lucide-book-open" size="xl" color="neutral" variant="outline" class="rounded-full" @click="s.readPage(id)"><span class="hidden-text">Source </span>{{ i + 1 }}. {{ page(id).title }}</UButton></div>
                  <div v-if="t.state === 'looking'" class="dots"><i /><i /><i /></div>
                  <template v-else><BoilPicture v-if="t.answer.picture" /><AnswerLines :turn="t" /></template>
                  <template v-if="t.state === 'done'">
                    <div class="actions">
                      <UButton size="lg" color="neutral" variant="ghost" :icon="s.copied === t.id ? 'i-lucide-check' : 'i-lucide-copy'" :label="s.copied === t.id ? 'Copied' : 'Copy'" @click="s.copy(t)" />
                      <UButton size="lg" color="neutral" variant="ghost" :icon="s.speaking === t.id ? 'i-lucide-square' : 'i-lucide-play'" :label="s.speaking === t.id ? 'Stop' : 'Play'" @click="s.play(t)" />
                      <UButton size="lg" color="neutral" :variant="s.saved.includes(t.question) ? 'soft' : 'ghost'" icon="i-lucide-star" label="Favorite" :aria-pressed="s.saved.includes(t.question)" @click="s.save(t)" />
                      <span v-if="s.voiceProblem === t.id" class="problem">This browser has no voice to read with.</span>
                    </div>
                    <div v-if="t === s.latest" class="replies"><UButton v-for="r in t.answer.replies" :key="r" size="xl" variant="outline" class="rounded-full" @click="s.ask(r)">{{ r }}</UButton></div>
                  </template>
                </div>
              </template>
            </UChatMessage>
          </section>
        </div>
      </main>
      <section v-if="s.turns.length || s.openPage" class="dock" aria-label="Ask"><div class="column">
        <UChatPrompt v-model="s.draft" variant="naked" placeholder="Ask anything" aria-label="Ask anything" :class="promptBox" :ui="prompt" @submit="s.ask(s.draft)"><UChatPromptSubmit class="rounded-full" size="xl" aria-label="Send" /></UChatPrompt>
      </div></section>
      <StatusBar />
      <Palette v-model:open="s.searching" @choose="s.choose" />
      <div class="hidden-text" role="status">{{ s.notice }}</div>
    </div>
  </UApp>
</template>
