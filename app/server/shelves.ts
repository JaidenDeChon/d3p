/** Puts each library file on a shelf, using the library's own list of sources. */
import { readFileSync } from 'node:fs'
import type { ShelfId } from '../shared/api.ts'

/** The list's shelf names, and the app's shelf for each. Maps aren't readable pages, so they have none. */
const SHELF_OF: Record<string, ShelfId> = {
  'Survival': 'survival', 'Everyday living': 'survival',
  'Medicine': 'medicine',
  'Encyclopedia': 'encyclopedia',
  'Science and math': 'lessons', 'Courses': 'lessons',
  'Repair': 'repair', 'Power and electronics': 'repair', 'Radio': 'repair', 'Computing': 'repair',
  'Studies': 'studies',
  'Classic books': 'books', 'Children\'s books': 'books',
}
/** For a file the list doesn't name: the folder it is in, as library-search sorts them. */
const SHELF_OF_FOLDER: Record<string, ShelfId> = { math: 'lessons', science: 'lessons', medicine: 'medicine', practical: 'survival', literature: 'books' }

/** One line of a CSV file, where a field in quotes may hold commas and doubled quotes. */
const fields = (line: string) => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(([, quoted, plain]) => quoted?.replaceAll('""', '"') ?? plain)

export function readShelves(csv: string): Map<string, ShelfId> {
  const [head, ...rows] = readFileSync(csv, 'utf8').trim().split(/\r?\n/).map(fields)
  const [shelf, files] = ['shelf', 'kiwix_files'].map(name => head.indexOf(name))
  return new Map(rows.filter(r => SHELF_OF[r[shelf]]).flatMap(r => r[files].split(';').filter(Boolean).map(file => [file, SHELF_OF[r[shelf]]] as const)))
}

export function shelfOf(shelves: Map<string, ShelfId>, id: string, folder: string): ShelfId {
  return shelves.get(id) ?? SHELF_OF_FOLDER[folder] ?? 'encyclopedia'
}
