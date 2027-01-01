/** Builds a tiny library with the same writer that real .zim files are made with. */
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

interface Writer {
  configIndexing(on: boolean, language: string): Writer
  configNbWorkers(count: number): Writer
  startZimCreation(file: string): Writer
  addItem(item: object): Promise<void>
  addMetadata(name: string, content: string): void
  addRedirection(path: string, title: string, target: string, hints: object): void
  setMainPath(path: string): void
  finishZimCreation(): Promise<void>
}
interface Libzim { Creator: new () => Writer, StringItem: new (path: string, type: string, title: string, hints: object, content: string | Buffer) => object }
export const { Creator, StringItem } = createRequire(new URL('../../../library-search/tools.mjs', import.meta.url))('@openzim/libzim') as Libzim

const PICTURE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const paragraph = (text: string) => `<p>${text}</p>`

const MEDICAL: Pages = {
  Burn: ['Burn', `
    <script>window.ran = true</script><div class="navbox">Every burn article</div>
    ${paragraph('A burn is an injury to skin caused by heat, electricity, chemicals or friction. Cool the burn with cool running water for 20 minutes, and take off rings and tight clothing near it.')}
    ${paragraph('Cover the burn with a clean, dry cloth. See <a href="Blister">blister</a>, <a href="Wound#care">wound</a>, <a href="Scald">scald</a> and <a href="https://example.org/more">more online</a>.')}
    <p><a href="javascript:window.ran = true" onclick="window.ran = true">A trap</a><img src="pictures/hand.png" alt="A hand" onerror="window.ran = true"><img src="https://example.org/tracker.png"></p>
    <h2>Care</h2><table><tr><th>Depth</th><td>Superficial</td></tr></table>`],
  Blister: ['Blister', `${paragraph('A blister is a small pocket of body fluid in the upper layers of the skin. Leave a blister whole, because the skin over it keeps germs out.')}<p>It can follow a <a href="Burn">burn</a> or <a href="Friction">friction</a>.</p>`],
  Wound: ['Wound', `${paragraph('A wound is a break in the skin. Press on a bleeding wound firmly with a clean cloth until the bleeding stops, and raise it if you can.')}<p>See <a href="Blister">blister</a>.</p>`],
  Friction: ['Friction', paragraph('Friction is the force that resists motion between two surfaces that touch each other.')],
}
const PREPARED: Pages = {
  'water': ['Water', paragraph('Store one gallon of water for each person for each day, for several days, for drinking and washing.')],
  'make-water-safe': ['Making water safe', `${paragraph('Boiling is the surest way to make creek water safe to drink. Bring the water to a rolling boil for one full minute, then let it cool before drinking.')}<p>Then <a href="water">store it</a>.</p>`],
}

/** A page's path, then its title and what it says. */
export type Pages = Record<string, [title: string, body: string]>

export async function write(file: string, title: string, pages: Pages, more?: (writer: Writer) => Promise<void>) {
  const writer = new Creator().configIndexing(true, 'eng').configNbWorkers(1).startZimCreation(file)
  for (const [path, [name, body]] of Object.entries(pages)) {
    await writer.addItem(new StringItem(path, 'text/html', name, { FRONT_ARTICLE: 1, COMPRESS: 1 }, `<html><head><title>${name}</title></head><body><h1>${name}</h1>${body}</body></html>`))
  }
  await more?.(writer)
  writer.setMainPath(Object.keys(pages)[0])
  for (const [name, value] of Object.entries({ Title: title, Language: 'eng', Date: '2026-01-01', Name: title, Description: title, Creator: 'Tests', Publisher: 'Tests' })) writer.addMetadata(name, value)
  await writer.finishZimCreation()
}

/** The file names are ones the library's own list knows, so each lands on its real shelf. */
export async function makeLibrary(dir: string): Promise<string> {
  const folder = join(dir, 'library')
  mkdirSync(folder, { recursive: true })
  await write(join(folder, 'mdwiki_en_all_maxi_2026-01.zim'), 'MDWiki', MEDICAL, async (writer) => {
    writer.addRedirection('Scald', 'Scald', 'Burn', { FRONT_ARTICLE: 1 })
    await writer.addItem(new StringItem('pictures/hand.png', 'image/png', '', {}, PICTURE))
    await writer.addItem(new StringItem('papers/first-aid.pdf', 'application/pdf', '', {}, '%PDF-1.4'))
  })
  await write(join(folder, 'ready.gov_en_all_2026-01.zim'), 'Ready.gov', PREPARED)
  return folder
}
