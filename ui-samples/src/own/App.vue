<script setup lang="ts">
import { CHATS, QUICK_STARTS, answer, page } from '../shared/library'
import AnswerLines from '../shared/AnswerLines.vue'
import BoilPicture from '../shared/BoilPicture.vue'
import Icon from '../shared/Icon.vue'
import PageView from '../shared/PageView.vue'
import StatusBar from '../shared/StatusBar.vue'
import { SEARCH_KEYS } from '../shared/shortcut'
import { useSample } from '../shared/useSample'
import AskBox from './AskBox.vue'
import Palette from './Palette.vue'

const s = useSample()
</script>

<template>
  <div class="shell" :class="{ closed: !s.sideOpen || !s.roomy }">
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <button class="icon-button" type="button" aria-label="Sidebar" :aria-expanded="s.sideOpen" aria-controls="side" @click="s.sideOpen = !s.sideOpen"><Icon name="panel" /></button>
      <h1>{{ s.title }}</h1>
      <button class="find glass" type="button" aria-keyshortcuts="Control+K Meta+K" @click="s.searching = true"><Icon name="search" size="1.125rem" /><span>Search</span><kbd aria-hidden="true">{{ SEARCH_KEYS }}</kbd></button>
    </header>

    <nav id="side" class="side glass" aria-label="Main" :style="!s.roomy && s.sideOpen ? { transform: 'none', visibility: 'visible' } : undefined">
      <button class="row" type="button" :aria-current="!s.turns.length && !s.openPage ? 'page' : undefined" @click="s.newChat()"><Icon name="plus" /><span>New chat</span></button>
      <button class="row" type="button" @click="s.searching = true"><Icon name="library" /><span>Library</span></button>
      <template v-if="s.saved.length"><h2>Favorites</h2><button v-for="q in s.saved" :key="q" class="row" type="button" @click="s.ask(q)"><Icon name="star" /><span>{{ q }}</span></button></template>
      <h2>Chats</h2>
      <button v-for="c in CHATS" :key="c.id" class="row" type="button" :aria-current="s.chat === c.id && !s.openPage ? 'page' : undefined" @click="s.openChat(c.id)"><span>{{ c.title }}</span></button>
    </nav>

    <main id="content" :ref="(el) => { s.scroller = el as HTMLElement }" class="scroll" :class="{ bare: !s.turns.length && !s.openPage }" tabindex="-1">
      <div class="column">
        <PageView v-if="s.openPage" :id="s.openPage" />
        <template v-else-if="!s.turns.length">
          <AskBox v-model="s.draft" :busy="s.busy" @send="s.ask" />
          <div class="starts"><button v-for="q in QUICK_STARTS" :key="q.label" class="pill" type="button" @click="s.ask(answer(q.answer).question)"><Icon :name="q.icon" />{{ q.label }}</button></div>
        </template>
        <section v-for="t in s.turns" v-else :key="t.id" class="turn" :aria-label="t.question">
          <h2 class="asked">{{ t.question }}</h2>
          <div v-if="t.answer.sources.length" class="sources"><button v-for="(id, i) in t.answer.sources" :key="id" class="pill" type="button" @click="s.readPage(id)"><Icon name="book-open" size="1.125rem" /><span><span class="hidden-text">Source </span>{{ i + 1 }}. {{ page(id).title }}</span></button></div>
          <div v-if="t.state === 'looking'" class="dots"><i /><i /><i /></div>
          <template v-else><BoilPicture v-if="t.answer.picture" /><AnswerLines :turn="t" /></template>
          <template v-if="t.state === 'done'">
            <div class="actions">
              <button class="quiet" type="button" @click="s.copy(t)"><Icon :name="s.copied === t.id ? 'check' : 'copy'" size="1.125rem" />{{ s.copied === t.id ? 'Copied' : 'Copy' }}</button>
              <button class="quiet" type="button" @click="s.play(t)"><Icon :name="s.speaking === t.id ? 'stop' : 'play'" size="1.125rem" />{{ s.speaking === t.id ? 'Stop' : 'Play' }}</button>
              <button class="quiet" type="button" :aria-pressed="s.saved.includes(t.question)" @click="s.save(t)"><Icon name="star" size="1.125rem" />Favorite</button>
              <span v-if="s.voiceProblem === t.id" class="problem">This browser has no voice to read with.</span>
            </div>
            <div v-if="t === s.latest" class="replies"><button v-for="r in t.answer.replies" :key="r" class="pill reply" type="button" @click="s.ask(r)">{{ r }}</button></div>
          </template>
        </section>
      </div>
    </main>
    <div v-if="s.turns.length || s.openPage" class="dock"><div class="column"><AskBox v-model="s.draft" :busy="s.busy" @send="s.ask" /></div></div>
    <StatusBar />
    <Palette v-model:open="s.searching" @choose="s.choose" />
    <div class="hidden-text" role="status">{{ s.notice }}</div>
  </div>
</template>
