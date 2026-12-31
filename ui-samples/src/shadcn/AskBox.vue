<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Button } from '@repo/shadcn-vue/components/ui/button'
import Icon from '../shared/Icon.vue'
defineProps<{ busy: boolean }>()
const emit = defineEmits<{ send: [text: string] }>()
const text = defineModel<string>({ required: true })
const field = ref<HTMLInputElement>()
onMounted(() => field.value?.focus({ preventScroll: true }))
</script>

<template>
  <form aria-label="Ask" class="glass flex items-center gap-2 rounded-[2rem] py-2 pr-2 pl-6 has-[input:focus]:ring-3 has-[input:focus]:ring-ring" @submit.prevent="emit('send', text)">
    <input ref="field" v-model="text" aria-label="Ask anything" placeholder="Ask anything" autocomplete="off" class="min-w-0 flex-1 h-11 bg-transparent text-[1.1875rem] outline-none! placeholder:text-muted-foreground placeholder:opacity-100">
    <Button type="submit" size="icon" class="size-11 rounded-full disabled:bg-accent disabled:text-muted-foreground disabled:opacity-100" aria-label="Send" :disabled="busy || !text.trim()"><Icon name="arrow-up" /></Button>
  </form>
</template>
