import type { Kind, ShelfId } from '../shared/api'

export interface Shelf { id: ShelfId, name: string, icon: string }
export const SHELVES: Shelf[] = [
  { id: 'survival', name: 'Survival', icon: 'tent' },
  { id: 'medicine', name: 'Medicine', icon: 'heart-pulse' },
  { id: 'encyclopedia', name: 'Encyclopedia', icon: 'book-open' },
  { id: 'lessons', name: 'Lessons', icon: 'graduation-cap' },
  { id: 'repair', name: 'Repair', icon: 'wrench' },
  { id: 'studies', name: 'Studies', icon: 'flask-conical' },
  { id: 'books', name: 'Books', icon: 'book-text' },
]
export const shelf = (id: ShelfId) => SHELVES.find(s => s.id === id)!

/** How far to trust a source, in a word or two. */
export const KIND: Record<Kind, string> = { reference: 'Reference', encyclopedia: 'Encyclopedia', community: 'Community answers', literature: 'Book' }

export const QUICK_STARTS = [
  { label: 'Water', icon: 'droplet', question: 'How do I make creek water safe to drink?' },
  { label: 'First aid', icon: 'first-aid', question: 'How do I stop a cut from bleeding?' },
  { label: 'Food', icon: 'soup', question: 'How do I know if canned food is safe to eat?' },
  { label: 'Fire', icon: 'flame', question: 'How do I start a fire without matches?' },
  { label: 'Shelter', icon: 'tent', question: 'How do I stay warm with no power?' },
  { label: 'Repair', icon: 'wrench', question: 'How do I fix a dripping tap?' },
]
