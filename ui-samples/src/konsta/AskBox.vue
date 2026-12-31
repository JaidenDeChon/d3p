<script setup lang="ts">
import { kGlass } from 'konsta/vue'
import { onMounted, ref } from 'vue'
import Icon from '../shared/Icon.vue'
// Konsta's own Messagebar gives its box no label and pins it to the whole screen's width, so this is its glass with a plain field.
defineProps<{ busy: boolean }>()
const emit = defineEmits<{ send: [text: string] }>()
const text = defineModel<string>({ required: true })
const field = ref<HTMLInputElement>()
onMounted(() => field.value?.focus({ preventScroll: true }))
</script>

<template>
  <kGlass component="form" aria-label="Ask" class="flex items-center gap-2 rounded-[2rem] py-2 pr-2 pl-6 has-[input:focus]:ring-3 has-[input:focus]:ring-(--acc)" @submit.prevent="emit('send', text)">
    <input ref="field" v-model="text" aria-label="Ask anything" placeholder="Ask anything" autocomplete="off" class="min-w-0 flex-1 h-11 bg-transparent text-[1.1875rem] outline-none! placeholder:text-(--mute) placeholder:opacity-100">
    <button type="submit" class="grid size-11 flex-none place-items-center rounded-full bg-(--acc) text-(--acc-ink) disabled:bg-(--tint) disabled:text-(--mute)" aria-label="Send" :disabled="busy || !text.trim()"><Icon name="arrow-up" /></button>
  </kGlass>
</template>
