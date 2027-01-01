<script setup lang="ts">
import { computed } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UChatMessage from '@nuxt/ui/components/ChatMessage.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import type { Outcome, Source } from '../../shared/api'
import { readAnswer } from '../../shared/answer'
import { deck } from '../deck'
import { KIND } from '../shelves'
import { NO_VOICE } from '../speech'
import type { LiveTurn } from '../talk'
import { pagesOf } from '../talk'
import AnswerLines from './answer-lines.vue'

const props = defineProps<{ turn: LiveTurn }>()
const d = deck()
const fresh = props.turn.outcome === null
/** Said in place of an answer, when there isn't one. */
const SAID: Partial<Record<Outcome, string>> = {
  'not-in-library': 'Not in the library.',
  'no-model': 'The AI isn\'t running.',
  'failed': 'The answer stopped early.',
  'stopped': 'Stopped.',
}

const answer = computed(() => readAnswer(props.turn.text))
const pages = computed(() => pagesOf(props.turn.sources))
const chips = computed(() => new Map(pages.value.flatMap((page, i) => page.numbers.map((n): [number, number] => [n, i + 1]))))
const done = computed(() => props.turn.outcome !== null)
const unsourced = computed(() => props.turn.outcome === 'answered' && !pages.value.length)
const favorite = computed(() => `${d.talk.chat}/${props.turn.id}`)
const parts = (text: string) => [{ type: 'text' as const, text }]
const read = ({ id, title, shelf, passage }: Source) => d.read({ id, title, shelf, passage })
</script>

<template>
  <section class="turn" :class="{ fresh }" :aria-label="turn.question">
    <UChatMessage :id="`${turn.id}-q`" role="user" side="right" variant="soft" :parts="parts(turn.question)" :ui="{ content: 'bubble text-lg font-medium rounded-3xl' }" />
    <UChatMessage :id="turn.id" role="assistant" side="left" variant="naked" :parts="parts('')" :ui="{ content: 'w-full', body: 'w-full', actions: 'static opacity-100' }">
      <template #content>
        <div class="flex flex-col gap-4">
          <p v-if="done && SAID[turn.outcome!]" class="quiet">{{ SAID[turn.outcome!] }}<template v-if="turn.outcome === 'no-model' && pages.length"> Here's where to read.</template></p>
          <div v-if="pages.length" class="sources">
            <UButton v-for="(page, i) in pages" :key="page.id" icon="i-lucide-book-open" variant="outline" @click="read(page)"><span><span class="hidden-text">Source </span>{{ i + 1 }}. {{ page.title }}</span> <span class="font-normal text-muted">{{ KIND[page.kind] }}</span></UButton>
          </div>
          <p v-if="(done || turn.text) && (turn.guess || unsourced)" class="guess"><UIcon name="i-lucide-triangle-alert" class="size-5" />{{ turn.guess ? 'A guess, with no source' : 'No source for this' }}</p>
          <AnswerLines v-if="answer.lines.length" :lines="answer.lines" :chips="chips" />
          <template v-if="!done">
            <p v-if="turn.looking && !pages.length" class="quiet">Searching for “{{ turn.looking }}”</p>
            <div v-else-if="!turn.text" class="dots"><i /><i /><i /></div>
            <div><UButton icon="i-lucide-square" variant="outline" @click="d.talk.stop()">Stop</UButton></div>
          </template>
          <div v-else-if="turn.outcome === 'not-in-library'" class="replies">
            <UButton icon="i-lucide-search" variant="outline" @click="d.look()">Search</UButton>
            <UButton variant="outline" @click="d.guess(turn)">Guess anyway</UButton>
          </div>
          <div v-else-if="answer.lines.length" class="actions">
            <UButton :icon="d.talk.copied === turn.id ? 'i-lucide-check' : 'i-lucide-copy'" :label="d.talk.copied === turn.id ? 'Copied' : 'Copy'" @click="d.talk.copy(turn)" />
            <UButton :icon="d.talk.speaking === turn.id ? 'i-lucide-square' : 'i-lucide-play'" :label="d.talk.speaking === turn.id ? 'Stop' : 'Play'" @click="d.talk.play(turn.id, d.talk.words(turn))" />
            <UButton :variant="d.isFavorite(favorite) ? 'soft' : 'ghost'" icon="i-lucide-star" label="Favorite" :aria-pressed="d.isFavorite(favorite)" @click="d.toggleFavorite({ kind: 'answer', id: favorite, title: turn.question })" />
            <span v-if="d.talk.voiceProblem === turn.id" class="problem">{{ NO_VOICE }}</span>
          </div>
          <div v-if="done && turn === d.talk.latest && answer.next.length" class="replies"><UButton v-for="q in answer.next" :key="q" color="primary" variant="outline" @click="d.ask(q)">{{ q }}</UButton></div>
        </div>
      </template>
    </UChatMessage>
  </section>
</template>
