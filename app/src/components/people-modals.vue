<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UModal from '@nuxt/ui/components/Modal.vue'
import UPinInput from '@nuxt/ui/components/PinInput.vue'
import USwitch from '@nuxt/ui/components/Switch.vue'
import { Refused } from '../api'
import { deck } from '../deck'

const d = deck()
const PIN_LENGTH = 4
const SECOND_MS = 1000
const digits = ref<number[]>([])
const problem = ref('')
const name = ref('')
const locked = ref(false)
const modal = { content: 'glass sheet max-w-sm divide-y-0', overlay: 'bg-(--veil) [backdrop-filter:var(--veil-blur)]', title: 'text-xl', header: 'pb-0' }
const pin = computed(() => digits.value.join(''))
const ready = computed(() => name.value.trim() && (!locked.value || pin.value.length === PIN_LENGTH))
const locking = computed({ get: () => d.unlocking !== null, set: (open) => { if (!open) d.unlocking = null } })
watch(() => [d.unlocking, d.adding], () => { digits.value = []; problem.value = ''; name.value = ''; locked.value = false })

async function check() {
  if (!d.unlocking) return
  try { await d.enter(d.unlocking, pin.value) }
  catch (error) {
    const wait = error instanceof Refused ? error.body.waitMs as number | undefined : undefined
    problem.value = wait ? `Wait ${Math.ceil(wait / SECOND_MS)} seconds.` : 'Wrong PIN. Try again.'
    digits.value = []
  }
}
const save = () => { if (ready.value) d.add(name.value.trim(), locked.value ? pin.value : '') }
</script>

<template>
  <UModal v-model:open="locking" :title="d.unlocking ? `${d.unlocking.name}'s PIN` : 'PIN'" description="Enter the PIN" :ui="{ ...modal, description: 'sr-only' }">
    <template #body>
      <div class="flex flex-col items-center gap-4">
        <UPinInput v-model="digits" type="number" mask autofocus size="xl" :length="PIN_LENGTH" :ui="{ root: 'gap-(--pad)', base: 'size-14 text-2xl' }" aria-label="PIN" @complete="check" />
        <p class="guess min-h-7" role="alert">{{ problem }}</p>
      </div>
    </template>
  </UModal>
  <UModal v-model:open="d.adding" title="Add a person" description="Name, and a PIN if you want one" :ui="{ ...modal, description: 'sr-only' }">
    <template #body>
      <form class="flex flex-col gap-4" @submit.prevent="save">
        <UInput v-model="name" autofocus size="xl" placeholder="Name" aria-label="Name" :ui="{ base: 'min-h-12 text-lg' }" />
        <USwitch v-model="locked" size="xl" label="Lock with a PIN" :ui="{ root: 'min-h-11 items-center', label: 'text-lg' }" />
        <UPinInput v-if="locked" v-model="digits" type="number" size="xl" :length="PIN_LENGTH" :ui="{ root: 'gap-(--pad)', base: 'size-14 text-2xl' }" aria-label="New PIN" />
        <UButton type="submit" block color="primary" variant="solid" :disabled="!ready">Save</UButton>
      </form>
    </template>
  </UModal>
</template>
