import { fileURLToPath } from 'node:url'
import ui from '@nuxt/ui/vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

type Sample = 'own' | 'shadcn' | 'nuxt' | 'konsta'

/** Everything goes into one HTML file, so no asset is ever too big to inline. */
const INLINE_EVERYTHING = Number.MAX_SAFE_INTEGER

const sample = (process.env.SAMPLE ?? 'own') as Sample
const local = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Nuxt UI's own options type asks for more than the plugin needs.
const nuxtUi = () => ui({ colorMode: false, router: false, autoImport: false, components: false } as never)
const stylePlugins = {
  own: () => [],
  shadcn: () => [tailwindcss()],
  nuxt: () => [nuxtUi()],
  konsta: () => [tailwindcss()],
}

export default defineConfig({
  plugins: [vue(), ...stylePlugins[sample](), viteSingleFile()],
  resolve: {
    alias: {
      '@repo/shadcn-vue/components/ui': local('./vendor/ui'),
      '@repo/shadcn-vue/lib': local('./vendor/lib'),
    },
  },
  build: {
    outDir: `dist/${sample}`,
    rollupOptions: { input: `${sample}.html` },
    assetsInlineLimit: INLINE_EVERYTHING,
    target: 'es2022',
  },
})
