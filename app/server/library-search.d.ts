/** The parts of ../library-search that the app uses. That folder is plain JavaScript. */
declare module '*/library-search/search.mjs' {
  import type { Archive } from '@openzim/libzim'

  export interface TitleHit { path: string, title: string }
  export interface Book {
    id: string, title: string, date: string, topic: string
    kind: 'reference' | 'encyclopedia' | 'community' | 'literature'
    zim: Archive
    titles: { suggest(text: string): { getResults(start: number, count: number): Iterable<TitleHit> } } | null
    pdf?: import('node:sqlite').DatabaseSync
  }
  export interface Passage { heading: string, text: string }
  export interface Found extends Passage { book: Book, path: string, title: string, i: number }
  export function passagesOf(book: Book, path: string): { title: string, vague: boolean, passages: Passage[] }
  export function hasPage(book: Book, path: string): boolean
  export function search(books: Book[], question: string, options?: { topic?: string, limit?: number }): Found[]
}
declare module '*/library-search/tools.mjs' {
  import type { Book } from '*/library-search/search.mjs'

  interface Tool { description: string, inputSchema: object, run(args: Record<string, unknown>): string }
  export interface Cited { source: string, title: string, heading: string, book: string, kind: Book['kind'] }
  export function libraryTools(dirs: string[], reader?: string, seen?: Set<string> | null): { tools: Record<string, Tool>, cited: Cited[], library(): Book[] }
}
