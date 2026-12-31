<script setup lang="ts">
import { kApp, kButton, kGlass, kList, kListItem, kMessage } from 'konsta/vue'
import AnswerLines from '../shared/AnswerLines.vue'
import BoilPicture from '../shared/BoilPicture.vue'
import Icon from '../shared/Icon.vue'
import PageView from '../shared/PageView.vue'
import StatusBar from '../shared/StatusBar.vue'
import { CHATS, QUICK_STARTS, answer, page } from '../shared/library'
import { isDark } from '../shared/settings'
import { SEARCH_KEYS } from '../shared/shortcut'
import { useSample } from '../shared/useSample'
import AskBox from './AskBox.vue'
import Palette from './Palette.vue'

const s = useSample()
const ink = { primaryTextIos: 'text-(--ink)', secondaryTextIos: 'text-(--mute)', activeBgIos: 'active:bg-(--tint)' }
const button = { textIos: 'text-(--acc)', outlineBorderIos: 'border-(--line)', tonalBgIos: 'bg-(--tint)', tonalTextIos: 'text-(--ink)' }
const quiet = { textIos: 'text-(--mute)', clearBgIos: 'bg-transparent hover:bg-(--tint)' }
const list = { bgIos: 'bg-transparent' }
</script>

<template>
  <kApp theme="ios" :dark="isDark" :safe-areas="false" class="h-full">
    <div class="shell" :class="{ closed: !s.sideOpen || !s.roomy }">
      <a class="skip" href="#content">Skip to content</a>
      <header class="top">
        <kGlass component="button" type="button" class="grid size-11 place-items-center rounded-full" aria-label="Sidebar" :aria-expanded="s.sideOpen" @click="s.sideOpen = !s.sideOpen"><Icon name="panel" /></kGlass>
        <h1>{{ s.title }}</h1>
        <kGlass component="button" type="button" class="flex h-11 items-center gap-2 rounded-full px-4" aria-keyshortcuts="Control+K Meta+K" @click="s.searching = true"><Icon name="search" size="1.125rem" />Search<kbd class="text-sm whitespace-nowrap" aria-hidden="true">{{ SEARCH_KEYS }}</kbd></kGlass>
      </header>

      <kGlass component="nav" class="side" aria-label="Main" :highlight="false" :style="!s.roomy && s.sideOpen ? { transform: 'none', visibility: 'visible' } : undefined">
        <kList nested :dividers="false" :colors="list" class="my-0!">
          <kListItem link link-component="button" :chevron="false" title="New chat" :colors="ink" :content-class="`w-full rounded-xl text-left ${!s.turns.length && !s.openPage ? 'bg-(--tint)' : ''}`" @click="s.newChat()"><template #media><Icon name="plus" /></template></kListItem>
          <kListItem link link-component="button" :chevron="false" title="Library" :colors="ink" content-class="w-full rounded-xl text-left" @click="s.searching = true"><template #media><Icon name="library" /></template></kListItem>
        </kList>
        <template v-if="s.saved.length"><h2>Favorites</h2><kList nested :dividers="false" :colors="list" class="my-0!"><kListItem v-for="q in s.saved" :key="q" link link-component="button" :chevron="false" :title="q" :colors="ink" content-class="w-full rounded-xl text-left" @click="s.ask(q)" /></kList></template>
        <h2>Chats</h2>
        <kList nested :dividers="false" :colors="list" class="my-0!"><kListItem v-for="c in CHATS" :key="c.id" link link-component="button" :chevron="false" :title="c.title" :colors="ink" :content-class="`w-full rounded-xl text-left ${s.chat === c.id && !s.openPage ? 'bg-(--tint)' : ''}`" @click="s.openChat(c.id)" /></kList>
      </kGlass>

      <main id="content" :ref="(el) => { s.scroller = el as HTMLElement }" class="scroll" :class="{ bare: !s.turns.length && !s.openPage }" tabindex="-1">
        <div class="column">
          <PageView v-if="s.openPage" :id="s.openPage" />
          <template v-else-if="!s.turns.length">
            <AskBox v-model="s.draft" :busy="s.busy" @send="s.ask" />
            <div class="starts"><kButton v-for="q in QUICK_STARTS" :key="q.label" inline tonal rounded large :colors="button" class="w-auto! gap-2" @click="s.ask(answer(q.answer).question)"><Icon :name="q.icon" />{{ q.label }}</kButton></div>
          </template>
          <section v-for="t in s.turns" v-else :key="t.id" class="turn" :aria-label="t.question">
            <kMessage type="sent" :colors="{ messageSent: 'text-(--acc-ink)', bubbleSentIos: 'bg-(--acc)' }"><template #text><h2 class="text-lg font-medium">{{ t.question }}</h2></template></kMessage>
            <div v-if="t.answer.sources.length" class="sources"><kButton v-for="(id, i) in t.answer.sources" :key="id" inline outline rounded large :colors="{ ...button, textIos: 'text-(--ink)' }" class="w-auto! gap-2" @click="s.readPage(id)"><Icon name="book-open" size="1.125rem" /><span><span class="hidden-text">Source </span>{{ i + 1 }}. {{ page(id).title }}</span></kButton></div>
            <div v-if="t.state === 'looking'" class="dots"><i /><i /><i /></div>
            <template v-else><BoilPicture v-if="t.answer.picture" /><AnswerLines :turn="t" /></template>
            <template v-if="t.state === 'done'">
              <div class="actions">
                <kButton inline clear rounded large :colors="quiet" class="w-auto! gap-2" @click="s.copy(t)"><Icon :name="s.copied === t.id ? 'check' : 'copy'" size="1.125rem" />{{ s.copied === t.id ? 'Copied' : 'Copy' }}</kButton>
                <kButton inline clear rounded large :colors="quiet" class="w-auto! gap-2" @click="s.play(t)"><Icon :name="s.speaking === t.id ? 'stop' : 'play'" size="1.125rem" />{{ s.speaking === t.id ? 'Stop' : 'Play' }}</kButton>
                <kButton inline clear rounded large :colors="quiet" class="w-auto! gap-2 aria-pressed:bg-(--tint)" :aria-pressed="s.saved.includes(t.question)" @click="s.save(t)"><Icon name="star" size="1.125rem" />Favorite</kButton>
                <span v-if="s.voiceProblem === t.id" class="problem">This browser has no voice to read with.</span>
              </div>
              <div v-if="t === s.latest" class="replies"><kButton v-for="r in t.answer.replies" :key="r" inline outline rounded large :colors="button" class="w-auto!" @click="s.ask(r)">{{ r }}</kButton></div>
            </template>
          </section>
        </div>
      </main>
      <div v-if="s.turns.length || s.openPage" class="dock"><div class="column"><AskBox v-model="s.draft" :busy="s.busy" @send="s.ask" /></div></div>
      <StatusBar />
      <Palette v-model:open="s.searching" @choose="s.choose" />
      <div class="hidden-text" role="status">{{ s.notice }}</div>
    </div>
  </kApp>
</template>
