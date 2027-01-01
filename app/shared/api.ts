/** What the server and the screens say to each other. */
export type ShelfId = 'survival' | 'medicine' | 'encyclopedia' | 'lessons' | 'repair' | 'studies' | 'books'
export type Kind = 'reference' | 'encyclopedia' | 'community' | 'literature'

/** One library file. */
export interface Collection { id: string, title: string, date: string, shelf: ShelfId, kind: Kind, pages: number }

/** A page is named by its collection and its path inside it, like `mdwiki_en_all_maxi:Burn`. */
export interface PageCard { id: string, title: string, collection: string, shelf: ShelfId, kind: Kind }
export interface SearchHit extends PageCard { heading: string, passage: string }
export interface LibraryPage extends PageCard { html: string, /** The file itself, when the page is a PDF. */ file?: string }
export interface PageList { pages: PageCard[], /** Where the next part starts, if there is one. */ next: number | null }
export interface Graph { spots: (PageCard & { step: 0 | 1 | 2, parent?: string })[], lines: [from: string, to: string][] }

/** `n` is the number the model cites. It stays the same for a passage until the app restarts. */
export interface Source extends PageCard { n: number, heading: string, passage: string }

export type Outcome = 'answered' | 'not-in-library' | 'no-model' | 'failed' | 'stopped'
export interface Turn { id: string, question: string, text: string, sources: Source[], outcome: Outcome, guess?: true }
export interface Chat { id: string, title: string, turns: Turn[] }
export type ChatTitle = Pick<Chat, 'id' | 'title'>
export interface Favorite {
  kind: 'page' | 'answer'
  /** A page's id, or a chat's and a turn's joined by a slash. */
  id: string
  title: string
  folder: string
  /** Only for a page. */
  shelf?: ShelfId
}

export interface Person { id: string, name: string, color: string, locked: boolean }
export interface Me extends Person { chats: ChatTitle[], favorites: Favorite[], folders: string[] }

export interface AskRequest { question: string, chat?: string, model?: string, /** Answer this turn again without the library. */ guess?: string }
export type AskEvent =
  | { type: 'started', chat: ChatTitle, turn: string }
  | { type: 'searching', query: string }
  | { type: 'sources', sources: Source[] }
  | { type: 'text', text: string }
  | { type: 'done', turn: Turn }

export interface Device { battery: { percent: number, charging: boolean } | null, freeBytes: number, models: string[] }
