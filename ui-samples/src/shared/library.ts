export type ShelfId = 'survival' | 'medicine' | 'encyclopedia' | 'lessons' | 'repair' | 'books'

export interface Page {
  id: string
  title: string
  shelf: ShelfId
  body: string[]
  /** Someone in trouble may need it now, so search puts it ahead of equal matches. */
  urgent?: true
}
export interface Shelf { id: ShelfId, name: string, icon: string }
export interface Line { kind: 'step' | 'text' | 'warn', text: string, cite?: number[] }
export interface Answer {
  id: string
  question: string
  /** Words that lead a typed question to this answer. */
  words: string[]
  sources: string[]
  picture?: 'boil'
  lines: Line[]
  replies: string[]
}

export const SHELVES: Shelf[] = [
  { id: 'survival', name: 'Survival', icon: 'tent' },
  { id: 'medicine', name: 'Medicine', icon: 'heart-pulse' },
  { id: 'encyclopedia', name: 'Encyclopedia', icon: 'book-open' },
  { id: 'lessons', name: 'Lessons', icon: 'graduation-cap' },
  { id: 'repair', name: 'Repair', icon: 'wrench' },
  { id: 'books', name: 'Books', icon: 'book-text' },
]

/** Sample pages. The titles are made up; the safety advice follows current public health guidance. */
export const PAGES: Page[] = [
  { id: 'safe-water', urgent: true, title: 'Making water safe', shelf: 'survival', body: ['Use bottled water first if you have it.', 'If the water is cloudy, pour it through a clean cloth, or let it settle and pour off the clear part.', 'Bring it to a rolling boil for 1 minute. Above 6,500 feet, boil it for 3 minutes. Let it cool.', 'Boiling and bleach can\'t make water safe if it holds fuel, toxic chemicals or radioactive material. Use another source.'] },
  { id: 'bleach-water', title: 'Bleach for drinking water', shelf: 'survival', body: ['Use plain, unscented household bleach marked 5% to 9%. Follow the label if it gives directions for drinking water.', 'Add 8 drops to a gallon of clear water, or 2 drops to a quart. Double it if the water is cloudy or very cold.', 'Stir, then wait at least 30 minutes before drinking.'] },
  { id: 'store-water', title: 'Storing water', shelf: 'survival', body: ['Store at least 1 gallon a day for each person. Keep enough for 3 days, and 2 weeks if you can.', 'Replace tap water you stored every 6 months.', 'Keep it somewhere cool and dark, away from fuel and pesticides.'] },
  { id: 'containers', title: 'Water containers', shelf: 'survival', body: ['Food-grade containers with a tight lid are best.', 'Never use one that has held bleach, pesticide or any other toxic chemical.', 'Wash the container with soap and rinse it well before you fill it.'] },
  { id: 'canned-food', title: 'Canned food', shelf: 'survival', body: ['Throw out any can that is bulging, leaking, badly rusted or deeply dented.', 'Never taste food to find out whether it is safe.'] },
  { id: 'indoor-air', urgent: true, title: 'Stoves, generators and indoor air', shelf: 'survival', body: ['Never run a generator, grill or camp stove indoors, in a tent or in a garage. The fumes can kill, and you can\'t see or smell them.', 'Keep a generator outside, at least 20 feet from doors and windows.'] },
  { id: 'keep-warm', urgent: true, title: 'Keeping warm', shelf: 'survival', body: ['Get dry first. Wet clothes take heat away fast.', 'Wear loose layers, a hat and dry socks.', 'Stay out of the wind, and put something between you and the ground.'] },
  { id: 'bleeding', urgent: true, title: 'Stopping a bleed', shelf: 'medicine', body: ['Press firmly on the wound with a clean cloth.', 'If blood soaks through, add more cloth on top and keep pressing. Don\'t lift the first one.', 'If it won\'t stop, or the blood spurts, get emergency help at once.'] },
  { id: 'clean-cut', title: 'Cleaning a cut', shelf: 'medicine', body: ['Wash your hands first.', 'Once the bleeding stops, rinse the cut with clean running water. Use soap around it, not in it.', 'Cover it with a clean bandage and change it every day.'] },
  { id: 'burns', urgent: true, title: 'Cooling a burn', shelf: 'medicine', body: ['Hold the burn under cool running water for at least 10 minutes.', 'Don\'t use ice, butter or oil.'] },
  { id: 'sand-filter', title: 'Slow sand filter', shelf: 'encyclopedia', body: ['Water passes slowly down through a deep bed of sand. A living layer on top breaks down much of what is caught there.', 'Water from a home-built filter still has to be boiled or disinfected before drinking.'] },
  { id: 'water-cycle', title: 'Water cycle', shelf: 'encyclopedia', body: ['Water rises from seas and lakes as vapor, cools into clouds, and falls again as rain and snow.'] },
  { id: 'fractions', title: 'Fractions', shelf: 'lessons', body: ['A fraction is part of a whole. In 3/4, the whole is cut into 4 equal parts and you have 3 of them.'] },
  { id: 'cells', title: 'What a cell is', shelf: 'lessons', body: ['Every living thing is made of cells. Some are a single cell, and a person has trillions.'] },
  { id: 'dripping-tap', title: 'Fixing a dripping tap', shelf: 'repair', body: ['Turn the water off at the valve under the sink, then open the tap to let it drain.', 'Most drips come from a worn washer or O-ring. Take the old one with you to match its size.'] },
  { id: 'bike-tube', title: 'Patching a bicycle tube', shelf: 'repair', body: ['Pump up the tube and listen for the leak, or hold it under water and look for bubbles.', 'Dry it, roughen the rubber, spread the glue thin and let it turn tacky before you press on the patch.'] },
  { id: 'walden', title: 'Walden', shelf: 'books', body: ['Henry David Thoreau, 1854. Two years in a small cabin beside a pond.'] },
  { id: 'crusoe', title: 'Robinson Crusoe', shelf: 'books', body: ['Daniel Defoe, 1719. A shipwrecked sailor builds a life on an island.'] },
]

export const ANSWERS: Answer[] = [
  { id: 'creek', question: 'How do I make creek water safe to drink?', words: ['creek', 'river', 'safe', 'drink', 'boil', 'purify', 'water'], sources: ['safe-water'], picture: 'boil',
    lines: [
      { kind: 'step', text: 'If it\'s cloudy, pour it through a clean cloth.', cite: [1] },
      { kind: 'step', text: 'Boil it for 1 minute. Above 6,500 feet, boil it for 3.', cite: [1] },
      { kind: 'step', text: 'Let it cool, then keep it covered.', cite: [1] },
      { kind: 'warn', text: 'Boiling won\'t remove fuel or chemicals.', cite: [1] },
    ], replies: ['I can\'t make a fire', 'How long will it keep?', 'How much do I need?'] },
  { id: 'nofire', question: 'I can\'t make a fire', words: ['fire', 'bleach', 'without', 'boiling', 'drops'], sources: ['bleach-water', 'safe-water'],
    lines: [
      { kind: 'text', text: 'Use plain, unscented household bleach marked 5% to 9%.', cite: [1] },
      { kind: 'step', text: 'Add 8 drops to each gallon, or 16 if it\'s cloudy.', cite: [1] },
      { kind: 'step', text: 'Stir, then wait 30 minutes.', cite: [1] },
      { kind: 'warn', text: 'Bleach won\'t fix fuel or chemicals.', cite: [2] },
    ], replies: ['How long will it keep?', 'Which containers are safe?'] },
  { id: 'keep', question: 'How long will it keep?', words: ['keep', 'store', 'long', 'last', 'storage'], sources: ['store-water'],
    lines: [
      { kind: 'text', text: 'Replace stored tap water every 6 months.', cite: [1] },
      { kind: 'text', text: 'Keep it sealed, cool and dark, away from fuel.', cite: [1] },
    ], replies: ['How much do I need?', 'Which containers are safe?'] },
  { id: 'much', question: 'How much do I need?', words: ['much', 'many', 'gallon', 'gallons', 'need'], sources: ['store-water'],
    lines: [
      { kind: 'text', text: 'At least 1 gallon a day for each person.', cite: [1] },
      { kind: 'text', text: 'Keep enough for 3 days, or 2 weeks if you can.', cite: [1] },
    ], replies: ['How long will it keep?', 'Which containers are safe?'] },
  { id: 'containers', question: 'Which containers are safe?', words: ['container', 'containers', 'bottle', 'jug', 'barrel'], sources: ['containers'],
    lines: [
      { kind: 'text', text: 'Food-grade ones with a tight lid. Wash them with soap and rinse well first.', cite: [1] },
      { kind: 'warn', text: 'Never use one that held chemicals.', cite: [1] },
    ], replies: ['How long will it keep?', 'How much do I need?'] },
  { id: 'bleed', question: 'How do I stop a cut from bleeding?', words: ['cut', 'bleed', 'bleeding', 'blood', 'wound', 'aid', 'first'], sources: ['bleeding'],
    lines: [
      { kind: 'step', text: 'Press firmly on it with a clean cloth.', cite: [1] },
      { kind: 'step', text: 'Keep pressing. If blood soaks through, add more cloth on top.', cite: [1] },
      { kind: 'warn', text: 'If it spurts or won\'t stop, get emergency help now.', cite: [1] },
    ], replies: ['How do I clean it?', 'How do I treat a burn?'] },
  { id: 'clean', question: 'How do I clean it?', words: ['clean', 'wash', 'bandage', 'infection'], sources: ['clean-cut'],
    lines: [
      { kind: 'step', text: 'Wash your hands.', cite: [1] },
      { kind: 'step', text: 'Once the bleeding stops, rinse the cut with clean running water.', cite: [1] },
      { kind: 'step', text: 'Cover it with a clean bandage. Change it every day.', cite: [1] },
    ], replies: ['How do I stop a cut from bleeding?', 'How do I treat a burn?'] },
  { id: 'burn', question: 'How do I treat a burn?', words: ['burn', 'burned', 'scald'], sources: ['burns'],
    lines: [
      { kind: 'text', text: 'Hold it under cool running water for at least 10 minutes.', cite: [1] },
      { kind: 'warn', text: 'No ice, butter or oil.', cite: [1] },
    ], replies: ['How do I stop a cut from bleeding?'] },
  { id: 'food', question: 'Is this canned food safe?', words: ['food', 'can', 'canned', 'eat', 'tin'], sources: ['canned-food'],
    lines: [
      { kind: 'text', text: 'Throw it out if it\'s bulging, leaking, badly rusted or deeply dented.', cite: [1] },
      { kind: 'warn', text: 'Never taste it to check.', cite: [1] },
    ], replies: ['How do I make creek water safe to drink?'] },
  { id: 'stove', question: 'Can I run a camp stove indoors?', words: ['stove', 'indoors', 'generator', 'grill', 'carbon', 'monoxide', 'inside'], sources: ['indoor-air'],
    lines: [
      { kind: 'warn', text: 'No. The fumes can kill, and you can\'t see or smell them.', cite: [1] },
      { kind: 'text', text: 'Use it outside, away from doors and windows. Never use it in a tent or garage.', cite: [1] },
    ], replies: ['How do I keep warm?'] },
  { id: 'warm', question: 'How do I keep warm?', words: ['warm', 'cold', 'shelter', 'freezing', 'heat'], sources: ['keep-warm'],
    lines: [
      { kind: 'step', text: 'Get dry first.', cite: [1] },
      { kind: 'step', text: 'Put on loose layers, a hat and dry socks.', cite: [1] },
      { kind: 'step', text: 'Get out of the wind and up off the ground.', cite: [1] },
    ], replies: ['Can I run a camp stove indoors?'] },
  { id: 'tap', question: 'How do I fix a dripping tap?', words: ['tap', 'faucet', 'drip', 'dripping', 'leak', 'repair'], sources: ['dripping-tap'],
    lines: [
      { kind: 'step', text: 'Turn off the water under the sink, then open the tap to drain it.', cite: [1] },
      { kind: 'step', text: 'Replace the worn washer or O-ring with one the same size.', cite: [1] },
    ], replies: ['How do I make creek water safe to drink?'] },
]

export const NOT_FOUND: Answer = {
  id: 'none', question: '', words: [], sources: [],
  lines: [{ kind: 'text', text: 'That isn\'t in this small sample library.' }],
  replies: ['How do I make creek water safe to drink?', 'How do I stop a cut from bleeding?'],
}

export interface QuickStart { label: string, icon: string, answer: string }
export const QUICK_STARTS: QuickStart[] = [
  { label: 'Water', icon: 'droplet', answer: 'creek' },
  { label: 'First aid', icon: 'first-aid', answer: 'bleed' },
  { label: 'Food', icon: 'soup', answer: 'food' },
  { label: 'Fire', icon: 'flame', answer: 'stove' },
  { label: 'Shelter', icon: 'tent', answer: 'warm' },
  { label: 'Repair', icon: 'wrench', answer: 'tap' },
]

export interface Chat { id: string, title: string, answers: string[] }
export const CHATS: Chat[] = [
  { id: 'chat-water', title: 'Creek water', answers: ['creek'] },
  { id: 'chat-cut', title: 'Cut hand', answers: ['bleed', 'clean'] },
  { id: 'chat-cold', title: 'Staying warm', answers: ['warm'] },
]

export const page = (id: string) => PAGES.find(p => p.id === id)!
export const answer = (id: string) => ANSWERS.find(a => a.id === id)!
export const shelf = (id: ShelfId) => SHELVES.find(s => s.id === id)!

const tidy = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]+/g, '')

/** The scripted stand-in for the model: exact question first, then the most shared words. */
export function findAnswer(question: string): Answer {
  const asked = tidy(question)
  const exact = ANSWERS.find(a => tidy(a.question) === asked)
  if (exact) return exact
  const words = new Set(asked.split(/\s+/))
  const scored = ANSWERS.map(a => ({ a, score: a.words.filter(w => words.has(w)).length }))
  const best = scored.reduce((top, next) => (next.score > top.score ? next : top))
  return best.score > 0 ? best.a : NOT_FOUND
}

/** What Copy and Play use: the answer as plain sentences. */
export function plainText(a: Answer): string {
  let step = 0
  return a.lines.map(line => (line.kind === 'step' ? `${++step}. ${line.text}` : line.text)).join('\n')
}
