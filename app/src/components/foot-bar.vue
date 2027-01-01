<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
import { deck } from '../deck'
import { SIZES, settings } from '../settings'

const d = deck()
const CLOCK_MS = 1000
const DEVICE_MS = 30_000
const BYTES_IN_GB = 1e9
const now = ref(new Date())
const tick = setInterval(() => { now.value = new Date() }, CLOCK_MS)
/** A missed reading shows the last one until the next. */
const check = setInterval(() => d.check().catch(() => {}), DEVICE_MS)
onBeforeUnmount(() => { clearInterval(tick); clearInterval(check) })
const time = computed(() => now.value.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))
const free = computed(() => Math.round((d.device?.freeBytes ?? 0) / BYTES_IN_GB).toLocaleString())
const sizes = computed(() => SIZES.map(x => ({ label: x.name, type: 'checkbox' as const, checked: settings.size === x.id, onSelect: () => { settings.size = x.id } })))
</script>

<template>
  <footer class="foot">
    <!-- A computer with no battery reports none. -->
    <span v-if="d.device?.battery"><UIcon :name="d.device.battery.charging ? 'i-lucide-battery-charging' : 'i-lucide-battery-medium'" class="size-5" /><span class="hidden-text">Battery </span>{{ d.device.battery.percent }}%</span>
    <span><UIcon name="i-lucide-hard-drive" class="size-4.5" /><span class="hidden-text">Storage </span>{{ free }} GB free</span>
    <i class="flex-1" />
    <UDropdownMenu :items="sizes" size="xl" :content="{ side: 'top', align: 'end' }"><UButton icon="i-lucide-a-large-small" aria-label="Text size"><span class="long p-0!">Text size</span></UButton></UDropdownMenu>
    <span>{{ time }}</span>
  </footer>
</template>
