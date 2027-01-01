import ui from '@nuxt/ui/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const SERVER = `http://127.0.0.1:${process.env.PORT ?? 4320}`
/** Names our styles can find each part by. The look itself is in src/styles. */
const LOOK = {
  button: {
    slots: { base: 'btn rounded-full min-h-11 min-w-11 justify-center whitespace-nowrap' },
    variants: { variant: { solid: 'b-solid', outline: 'b-outline', soft: 'b-soft', ghost: 'b-ghost' }, color: { primary: 'c-primary' }, square: { true: 'icon-only' } },
    defaultVariants: { size: 'xl', color: 'neutral', variant: 'ghost' },
  },
  dropdownMenu: {
    slots: { content: 'glass menu divide-y-0', viewport: 'divide-y-0', item: 'min-h-11 items-center px-4 rounded-(--r-in) before:rounded-(--r-in)', group: 'p-(--pad) not-first:mx-(--pad) not-first:px-0 not-first:border-t not-first:border-default' },
    defaultVariants: { size: 'xl' },
  },
}

export default defineConfig({
  plugins: [vue(), ui({ colorMode: false, router: false, autoImport: false, components: false, ui: LOOK } as Parameters<typeof ui>[0])],
  server: { proxy: { '/api': SERVER } },
  build: { target: 'es2022' },
})
