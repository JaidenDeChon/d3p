<script setup lang="ts">
import { Button } from '@repo/shadcn-vue/components/ui/button'
import { Kbd } from '@repo/shadcn-vue/components/ui/kbd'
import { Message, MessageAction, MessageActions, MessageContent } from '../../vendor/ai/message'
import { Suggestion } from '../../vendor/ai/suggestion'
import AnswerLines from '../shared/AnswerLines.vue'
import BoilPicture from '../shared/BoilPicture.vue'
import Icon from '../shared/Icon.vue'
import PageView from '../shared/PageView.vue'
import StatusBar from '../shared/StatusBar.vue'
import { CHATS, QUICK_STARTS, answer, page } from '../shared/library'
import { SEARCH_KEYS } from '../shared/shortcut'
import { useSample } from '../shared/useSample'
import AskBox from './AskBox.vue'
import Palette from './Palette.vue'

const s = useSample()
const row = 'w-full justify-start gap-3 h-11 px-3 rounded-xl text-base'
const pill = 'h-11 px-4 rounded-full text-base bg-(--solid)'
</script>

<template>
  <div class="shell" :class="{ closed: !s.sideOpen || !s.roomy }">
    <a class="skip" href="#content">Skip to content</a>
    <header class="top">
      <Button variant="ghost" size="icon" class="size-11 rounded-full" aria-label="Sidebar" :aria-expanded="s.sideOpen" @click="s.sideOpen = !s.sideOpen"><Icon name="panel" /></Button>
      <h1>{{ s.title }}</h1>
      <Button variant="ghost" class="glass h-11 rounded-full text-base text-muted-foreground" aria-keyshortcuts="Control+K Meta+K" @click="s.searching = true"><Icon name="search" size="1.125rem" />Search<Kbd class="text-foreground whitespace-nowrap" aria-hidden="true">{{ SEARCH_KEYS }}</Kbd></Button>
    </header>

    <nav class="side glass" aria-label="Main" :style="!s.roomy && s.sideOpen ? { transform: 'none', visibility: 'visible' } : undefined">
      <Button variant="ghost" :class="[row, !s.turns.length && !s.openPage && 'bg-accent']" :aria-current="!s.turns.length && !s.openPage ? 'page' : undefined" @click="s.newChat()"><Icon name="plus" />New chat</Button>
      <Button variant="ghost" :class="row" @click="s.searching = true"><Icon name="library" />Library</Button>
      <template v-if="s.saved.length"><h2>Favorites</h2><Button v-for="q in s.saved" :key="q" variant="ghost" :class="row" @click="s.ask(q)"><Icon name="star" /><span class="truncate">{{ q }}</span></Button></template>
      <h2>Chats</h2>
      <Button v-for="c in CHATS" :key="c.id" variant="ghost" :class="[row, s.chat === c.id && !s.openPage && 'bg-accent']" :aria-current="s.chat === c.id && !s.openPage ? 'page' : undefined" @click="s.openChat(c.id)">{{ c.title }}</Button>
    </nav>

    <main id="content" :ref="(el) => { s.scroller = el as HTMLElement }" class="scroll" :class="{ bare: !s.turns.length && !s.openPage }" tabindex="-1">
      <div class="column">
        <PageView v-if="s.openPage" :id="s.openPage" />
        <template v-else-if="!s.turns.length">
          <AskBox v-model="s.draft" :busy="s.busy" @send="s.ask" />
          <div class="starts"><Button v-for="q in QUICK_STARTS" :key="q.label" variant="outline" :class="pill" @click="s.ask(answer(q.answer).question)"><Icon :name="q.icon" />{{ q.label }}</Button></div>
        </template>
        <section v-for="t in s.turns" v-else :key="t.id" class="turn" :aria-label="t.question">
          <Message from="user"><MessageContent class="text-lg font-medium group-[.is-user]:rounded-3xl"><h2>{{ t.question }}</h2></MessageContent></Message>
          <Message from="assistant" class="max-w-full"><MessageContent class="w-full gap-4 text-base">
            <div v-if="t.answer.sources.length" class="sources"><Button v-for="(id, i) in t.answer.sources" :key="id" variant="outline" :class="pill" @click="s.readPage(id)"><Icon name="book-open" size="1.125rem" /><span><span class="hidden-text">Source </span>{{ i + 1 }}. {{ page(id).title }}</span></Button></div>
            <div v-if="t.state === 'looking'" class="dots"><i /><i /><i /></div>
            <template v-else><BoilPicture v-if="t.answer.picture" /><AnswerLines :turn="t" /></template>
            <template v-if="t.state === 'done'">
              <MessageActions class="flex-wrap">
                <MessageAction size="default" class="h-11 rounded-full text-muted-foreground" label=" " @click="s.copy(t)"><Icon :name="s.copied === t.id ? 'check' : 'copy'" size="1.125rem" />{{ s.copied === t.id ? 'Copied' : 'Copy' }}</MessageAction>
                <MessageAction size="default" class="h-11 rounded-full text-muted-foreground" label=" " @click="s.play(t)"><Icon :name="s.speaking === t.id ? 'stop' : 'play'" size="1.125rem" />{{ s.speaking === t.id ? 'Stop' : 'Play' }}</MessageAction>
                <MessageAction size="default" class="h-11 rounded-full text-muted-foreground aria-pressed:bg-accent aria-pressed:text-foreground" label=" " :aria-pressed="s.saved.includes(t.question)" @click="s.save(t)"><Icon name="star" size="1.125rem" />Favorite</MessageAction>
                <span v-if="s.voiceProblem === t.id" class="problem">This browser has no voice to read with.</span>
              </MessageActions>
              <div v-if="t === s.latest" class="replies"><Suggestion v-for="r in t.answer.replies" :key="r" :suggestion="r" class="h-11 text-base text-primary bg-(--solid)" @click="s.ask(r)" /></div>
            </template>
          </MessageContent></Message>
        </section>
      </div>
    </main>
    <div v-if="s.turns.length || s.openPage" class="dock"><div class="column"><AskBox v-model="s.draft" :busy="s.busy" @send="s.ask" /></div></div>
    <StatusBar />
    <Palette v-model:open="s.searching" @choose="s.choose" />
    <div class="hidden-text" role="status">{{ s.notice }}</div>
  </div>
</template>
