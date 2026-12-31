// Writes src/nuxt/icons.json: the Lucide icons the Nuxt UI sample uses, so it never fetches one online.
import fs from 'node:fs'

const SOURCE = 'node_modules/@iconify-json/lucide/icons.json'
const TARGET = 'src/nuxt/icons.json'
const USED = [
  'arrow-left', 'arrow-up', 'book-open', 'book-text', 'check', 'chevron-down', 'chevron-right', 'copy', 'copy-check',
  'droplet', 'flame', 'graduation-cap', 'heart-pulse', 'library', 'loader-circle', 'message-circle', 'panel-left',
  'play', 'plus', 'rotate-cw', 'search', 'soup', 'square', 'star', 'tent', 'wrench', 'x',
]

const lucide = JSON.parse(fs.readFileSync(SOURCE))
const find = name => lucide.icons[name] ?? lucide.icons[lucide.aliases[name]?.parent]
const missing = USED.filter(name => !find(name))
if (missing.length) throw new Error(`Not in Lucide: ${missing.join(', ')}`)

const icons = Object.fromEntries(USED.map(name => [name, find(name)]))
fs.writeFileSync(TARGET, `${JSON.stringify({ prefix: 'lucide', width: lucide.width, height: lucide.height, icons }, null, 1)}\n`)
