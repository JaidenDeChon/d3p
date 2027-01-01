/** A small made-up library, for looking at the app without the real files. The collections carry real names so each
    lands on its own shelf, but every word and drawing here was written for this sample. */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Pages } from '../support/library.ts'
import { StringItem, write } from '../support/library.ts'

const text = (...paragraphs: string[]) => paragraphs.map(p => `<p>${p}</p>`).join('')
const link = (path: string, words: string) => `<a href="${path}">${words}</a>`

const POT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="480" height="220">
  <rect width="480" height="220" rx="16" fill="#eef4fb"/>
  <g fill="none" stroke="#5b6b80" stroke-width="5" stroke-linecap="round"><path d="M205 60q-10-14 0-28M240 60q-10-14 0-28M275 60q-10-14 0-28"/></g>
  <path d="M160 84h160v62a22 22 0 0 1-22 22H182a22 22 0 0 1-22-22z" fill="#7d8ca0"/><rect x="150" y="76" width="180" height="14" rx="7" fill="#5b6b80"/>
  <circle cx="200" cy="116" r="7" fill="#dbe8f7"/><circle cx="240" cy="128" r="9" fill="#dbe8f7"/><circle cx="278" cy="112" r="6" fill="#dbe8f7"/>
  <path d="M196 204c-8-12 6-16 6-28 12 8 14 18 8 28zM236 204c-10-14 8-20 8-32 14 10 16 22 8 32zM276 204c-8-12 6-16 6-28 12 8 14 18 8 28z" fill="#e0702a"/>
</svg>`

const SURVIVAL: Pages = {
  'make-water-safe': ['Making water safe', `
    ${text(`Boiling is the surest way to make creek water safe to drink. It kills the germs that cause most stomach illness. It does not take out ${link('chemicals', 'chemicals')} or ${link('salt-water', 'salt')}.`)}
    <figure><img src="drawings/pot.svg" alt="A pot of water at a rolling boil over a fire"><figcaption>A rolling boil keeps bubbling when you stir it.</figcaption></figure>
    <h2>Boil it</h2>
    <ol><li>If the water is cloudy, let it settle, then pour it through a ${link('cloth-filter', 'clean cloth')}.</li><li>Bring the water to a rolling boil for one full minute. Above 6,500 feet, boil it for three minutes.</li><li>Let it cool with the lid on.</li><li>Keep it in a ${link('store-water', 'clean, covered container')}.</li></ol>
    <h2>If you can't boil it</h2>
    ${text(`Plain, unscented ${link('bleach', 'household bleach')} also works on clear water. So does a ${link('filter', 'filter')} made for germs, or ${link('sunlight', 'strong sunlight')} through a clear bottle.`)}
    <table><tr><th>Way</th><th>Time</th><th>Works on cloudy water</th></tr><tr><td>Boiling</td><td>1 minute</td><td>Yes, once it has settled</td></tr><tr><td>Bleach</td><td>30 minutes</td><td>Less well</td></tr><tr><td>Sunlight</td><td>6 hours</td><td>No</td></tr></table>`],
  'store-water': ['Storing water', text(`Keep at least one gallon of drinking water for each person for each day. Use clean containers with tight lids, and keep them away from ${link('chemicals', 'chemicals')}.`, `Write the date on each one. ${link('make-water-safe', 'Make the water safe')} again if it smells or looks wrong.`)],
  'bleach': ['Bleach for water', text(`Use only plain, unscented bleach. Stir it into clear water, wait 30 minutes, and check for a faint smell of chlorine. Read the label for its strength first.`, `${link('make-water-safe', 'Boiling')} is surer when you have a fire.`)],
  'filter': ['Water filters', text(`Look for a filter that names the germs it removes. A ${link('cloth-filter', 'cloth')} only takes out dirt. A ${link('sand-filter', 'slow sand filter')} can serve a whole house.`)],
  'cloth-filter': ['Cloth filter', text(`Fold a clean cotton cloth several times and pour the water through it slowly. This takes out dirt, not germs, so ${link('make-water-safe', 'boil the water')} next.`)],
  'sand-filter': ['Slow sand filter', text(`Water moves slowly down through wet sand, where a living layer on top traps germs. Keep the ${link('rain', 'water')} flowing so the layer stays alive.`)],
  'sunlight': ['Sunlight on bottles', text(`Fill a clear plastic bottle with clear water and lay it in full sun for six hours, or for two days if it is cloudy.`)],
  'chemicals': ['Chemicals in water', text(`Water near farms, mines or roads can hold chemicals that boiling leaves behind. Find ${link('rain', 'another source')} if you can.`)],
  'salt-water': ['Salt water', text(`Drinking salt water dries the body out. Boil it and catch the steam on a cool lid to get fresh water.`)],
  'rain': ['Catching rain', text(`Rain off a clean roof is a good source. Let the first few minutes run off, then fill ${link('store-water', 'covered barrels')}.`)],
  'fire': ['Starting a fire', text(`Start with dry tinder, then twigs no thicker than a pencil, then larger wood. Keep it low and out of the wind.`)],
  'keep-warm': ['Keeping warm with no power', text(`Pick one small room, close it off, and keep everyone in it. Wear several loose layers, and never burn charcoal indoors.`)],
  'canned-food': ['Is canned food still safe?', text(`Throw out any can that bulges, leaks or spurts when it is opened. A dent on the seam is a reason to throw it out too.`)],
}
const MEDICAL: Pages = {
  'Burn': ['Burn', text(`Cool the burn under cool running water for 20 minutes. Take off rings and tight clothing near it.`, `Cover it loosely with a clean cloth. Leave any ${link('Blister', 'blister')} whole.`)],
  'Blister': ['Blister', text(`The skin over a blister keeps germs out, so leave it whole. See also ${link('Burn', 'burn')}.`)],
  'Bleeding': ['Bleeding', text(`Press firmly on the wound with a clean cloth. Keep pressing for ten minutes without lifting it to look.`, `If blood soaks through, add more cloth on top and press harder.`)],
  'Broken_bone': ['Broken bone', text(`Keep the part still, and support it above and below the break. Check that the skin beyond it stays warm and keeps its color.`)],
  'Fever': ['Fever', text(`Rest, and drink water often. Lighter clothing helps more than cold water does.`)],
  'Hypothermia': ['Hypothermia', text(`Move the person somewhere dry, take off wet clothes, and warm the chest and belly first.`)],
  'Dehydration': ['Dehydration', text(`Dark urine, a dry mouth and dizziness are early signs. Take small sips of water often.`)],
}
const REPAIR: Pages = {
  'dripping-tap': ['Fix a dripping tap', text(`Turn the water off under the sink. Open the handle, lift out the old washer, and press in a new one of the same size.`)],
  'bike-tube': ['Patch a bike tube', text(`Find the hole by listening for air, or by holding the tube under water. Roughen the rubber, add glue, and press on the patch.`)],
  'lamp-cord': ['Replace a lamp cord', text(`Unplug the lamp first. Note which wire goes to which screw before you take the old cord off.`)],
}
const ENCYCLOPEDIA: Pages = {
  'Water': ['Water', text(`Water is a clear liquid that every known living thing needs. It covers most of the surface of the Earth.`)],
  'Fire': ['Fire', text(`Fire is the fast burning of fuel in air, which gives off heat and light.`)],
  'Moon': ['Moon', text(`The Moon goes around the Earth about once every 27 days, and causes most of the tides.`)],
}
const BOOKS: Pages = { 'the-long-road': ['The Long Road', text(`The road ran north for as long as anyone could remember, and nobody had ever asked it to stop.`)] }

export async function makeSampleLibrary(dir: string): Promise<string> {
  const folder = join(dir, 'library')
  mkdirSync(folder, { recursive: true })
  const file = (id: string) => join(folder, `${id}_2026-01.zim`)
  await write(file('ready.gov_en_all'), 'Ready.gov', SURVIVAL, writer => writer.addItem(new StringItem('drawings/pot.svg', 'image/svg+xml', '', {}, POT)))
  await write(file('mdwiki_en_all_maxi'), 'MDWiki', MEDICAL)
  await write(file('medlineplus.gov_en_all'), 'MedlinePlus', { fever: MEDICAL.Fever, dehydration: MEDICAL.Dehydration })
  await write(file('ifixit_en_all'), 'iFixit', REPAIR)
  await write(file('wikipedia_en_all_maxi'), 'Wikipedia', ENCYCLOPEDIA)
  await write(file('gutenberg_en_lcc-ps'), 'American literature', BOOKS)
  return folder
}
