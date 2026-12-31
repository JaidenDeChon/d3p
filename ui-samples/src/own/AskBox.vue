<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Icon from '../shared/Icon.vue'
defineProps<{ busy: boolean }>()
const emit = defineEmits<{ send: [text: string] }>()
const text = defineModel<string>({ required: true })
const field = ref<HTMLInputElement>()
onMounted(() => field.value?.focus({ preventScroll: true }))
</script>

<template>
  <form class="ask glass" aria-label="Ask" @submit.prevent="emit('send', text)">
    <input ref="field" v-model="text" aria-label="Ask anything" placeholder="Ask anything" autocomplete="off" enterkeyhint="send">
    <button class="icon-button go" type="submit" aria-label="Send" :disabled="busy || !text.trim()"><Icon name="arrow-up" /></button>
  </form>
</template>
