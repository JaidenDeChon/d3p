<script setup lang="ts">
import { ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxRoot } from 'reka-ui'
import { computed, nextTick, ref, watch } from 'vue'
import { Button } from '@repo/shadcn-vue/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@repo/shadcn-vue/components/ui/dialog'
import Icon from '../shared/Icon.vue'
import PageView from '../shared/PageView.vue'
import Pieces from '../shared/Pieces.vue'
import { SHELVES } from '../shared/library'
import type { Result, Scope } from '../shared/search'
import { counts, search } from '../shared/search'

// shadcn-vue's own Command does its own plain matching, so this uses the Reka UI list it is built on.
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ choose: [result: Result] }>()
const query = ref('')
const scope = ref<Scope>('all')
const lit = ref<Result>()
const list = ref<InstanceType<typeof ListboxRoot>>()
const scopes = computed(() => [{ id: 'all' as Scope, name: 'Everything', icon: '' }, ...SHELVES])
const tally = computed(() => counts(query.value))
const groups = computed(() => search(query.value, scope.value))
watch(open, (now) => { if (now) { query.value = ''; scope.value = 'all' } })
watch(groups, (now) => { lit.value = now[0]?.results[0]; nextTick(() => list.value?.highlightFirstItem?.()) }, { immediate: true })
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent :show-close-button="false" class="glass @container bg-(--glass) [backdrop-filter:var(--blur)] block max-w-4xl sm:max-w-4xl h-[36rem] max-h-[calc(100dvh-4rem)] overflow-hidden rounded-[1.75rem] p-0">
      <DialogTitle class="sr-only">Search</DialogTitle><DialogDescription class="sr-only">Search every page and chat</DialogDescription>
      <ListboxRoot ref="list" class="flex h-full flex-col" highlight-on-hover @highlight="(p: any) => { if (p?.value) lit = p.value }">
        <div class="flex items-center gap-3 pl-6 pr-2.5 pt-2.5 text-muted-foreground">
          <Icon name="search" /><ListboxFilter v-model="query" auto-focus aria-label="Search everything" placeholder="Search everything" class="flex-1 min-w-0 h-11 bg-transparent text-xl text-foreground outline-none! placeholder:text-muted-foreground" />
          <Button variant="ghost" size="icon" class="size-11 rounded-full" aria-label="Close" @click="open = false"><Icon name="x" /></Button>
        </div>
        <div class="flex gap-0.5 overflow-x-auto border-b px-5 pt-1 pb-3" role="group" aria-label="Shelves">
          <Button v-for="c in scopes" :key="c.id" :variant="scope === c.id ? 'default' : 'ghost'" class="h-11 rounded-full px-2.5 text-sm aria-pressed:bg-foreground aria-pressed:text-background" :aria-pressed="scope === c.id" @click="scope = c.id"><Icon v-if="c.icon" :name="c.icon" size="1.0625rem" />{{ c.name }} {{ tally[c.id] }}</Button>
        </div>
        <div class="grid min-h-0 flex-1 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
          <ListboxContent class="min-h-0 overflow-y-auto px-3 pt-2 pb-4" aria-label="Results">
            <ListboxGroup v-for="g in groups" :key="g.id">
              <ListboxGroupLabel class="px-3 pt-3 pb-1 text-sm font-medium text-muted-foreground">{{ g.label }}</ListboxGroupLabel>
              <ListboxItem v-for="r in g.results" :key="r.key" :value="r" class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 min-h-13 rounded-xl px-3 py-1.5 text-[1.0625rem] font-medium cursor-pointer data-[highlighted]:bg-accent outline-none" @select="emit('choose', r)">
                <Icon :name="r.icon" /><Pieces :pieces="r.pieces" /><small class="text-sm font-normal text-muted-foreground">{{ r.note }}</small>
                <Pieces v-if="query && r.passage.length" class="col-start-2 col-end-4 truncate text-[.9375rem] font-normal text-muted-foreground" :pieces="r.passage" />
              </ListboxItem>
            </ListboxGroup>
          </ListboxContent>
          <aside class="hidden @3xl:block overflow-y-auto border-l p-6 text-[1.0625rem]" aria-label="Preview"><PageView v-if="lit?.kind === 'page'" :id="lit.id" compact /><Pieces v-else-if="lit" :pieces="lit.passage" /></aside>
        </div>
      </ListboxRoot>
    </DialogContent>
  </Dialog>
</template>
