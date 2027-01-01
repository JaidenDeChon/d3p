// Packs every Lucide icon the app names into src/icons.json, so none is fetched. Run with: npm run icons
import fs from 'node:fs'

const root = new URL('../', import.meta.url)
const set = JSON.parse(fs.readFileSync(new URL('node_modules/@iconify-json/lucide/icons.json', root), 'utf8'))
const files = ['src/', 'src/components/'].flatMap(dir => fs.readdirSync(new URL(dir, root)).filter(f => /\.(vue|ts)$/.test(f)).map(f => fs.readFileSync(new URL(dir + f, root), 'utf8'))).join('\n')

/** Nuxt UI's own parts use these. */
const BUILT_IN = ['arrow-up', 'check', 'chevron-down', 'chevron-right', 'loader-circle', 'minus', 'search', 'square', 'rotate-ccw', 'x']
const named = [...files.matchAll(/i-lucide-([a-z0-9-]+)/g), ...files.matchAll(/(?:icon: |[?:] )'([a-z0-9-]+)'/g)].map(m => m[1])
const names = [...new Set([...BUILT_IN, ...named])].filter(n => set.icons[n] || set.aliases[n]).sort()
const icons = Object.fromEntries(names.map(n => [n, set.icons[n] ?? set.icons[set.aliases[n].parent]]))
fs.writeFileSync(new URL('src/icons.json', root), `${JSON.stringify({ prefix: 'lucide', width: 24, height: 24, icons }, null, 1)}\n`)
console.log(`${names.length} icons`)
