/** The people who share the deck: their chats, favorites and PINs, one file each. */
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Chat, Favorite, Me, Person, Turn } from '../shared/api.ts'

const COLORS = ['#b8324a', '#2f5fd0', '#7a4bb5', '#1d7a63', '#a3541a', '#5b616b']
const GUEST: Stored = { id: 'guest', name: 'Guest', color: '#5b616b', chats: [], favorites: [], folders: [] }
const KEY_BYTES = 32
const SALT_BYTES = 16
const TOKEN_BYTES = 24
export const PIN = /^\d{4}$/
const TRIES = 5
const WAIT_MS = 30_000
const TITLE_LENGTH = 60
/** Only the account that runs the app can read the files. */
const PRIVATE = { file: 0o600, folder: 0o700 }

interface Lock { salt: string, hash: string }
interface Stored { id: string, name: string, color: string, lock?: Lock, chats: Chat[], favorites: Favorite[], folders: string[] }
export type Opened = { token: string } | { wrong: true } | { waitMs: number }

const hash = (pin: string, salt: string) => scryptSync(pin, salt, KEY_BYTES)
const makeLock = (pin: string): Lock => {
  const salt = randomBytes(SALT_BYTES).toString('hex')
  return { salt, hash: hash(pin, salt).toString('hex') }
}
const fits = (pin: string, lock: Lock) => timingSafeEqual(hash(pin, lock.salt), Buffer.from(lock.hash, 'hex'))

export class People {
  private readonly dir: string
  private readonly all = new Map<string, Stored>()
  private readonly sessions = new Map<string, string>()
  private readonly tries = new Map<string, { wrong: number, until: number }>()

  constructor(dataDir: string) {
    this.dir = join(dataDir, 'people')
    mkdirSync(this.dir, { recursive: true, mode: PRIVATE.folder })
    for (const file of readdirSync(this.dir).filter(f => f.endsWith('.json')).sort()) {
      const person: Stored = JSON.parse(readFileSync(join(this.dir, file), 'utf8'))
      this.all.set(person.id, person)
    }
    if (!this.all.has(GUEST.id)) this.save(structuredClone(GUEST))
  }

  private save(person: Stored) {
    this.all.set(person.id, person)
    const file = join(this.dir, `${person.id}.json`)
    // Written beside the old file and then swapped in, so a power cut never leaves half a file.
    writeFileSync(`${file}.new`, JSON.stringify(person, null, 1), { mode: PRIVATE.file })
    renameSync(`${file}.new`, file)
  }
  private card({ id, name, color, lock }: Stored): Person { return { id, name, color, locked: Boolean(lock) } }

  /** Guest comes last, after the people with names. */
  list(): Person[] {
    return [...this.all.values()].sort((a, b) => Number(a.id === GUEST.id) - Number(b.id === GUEST.id)).map(p => this.card(p))
  }
  add(name: string, pin: string): string {
    const id = randomUUID()
    this.save({ id, name, color: COLORS[(this.all.size - 1) % COLORS.length], ...(pin ? { lock: makeLock(pin) } : {}), chats: [], favorites: [], folders: [] })
    return this.start(id)
  }

  /** Switches to a person. Too many wrong PINs in a row means a wait. */
  open(id: string, pin = ''): Opened | null {
    const person = this.all.get(id)
    if (!person) return null
    if (person.lock) {
      const tries = this.tries.get(id) ?? { wrong: 0, until: 0 }
      if (tries.until > Date.now()) return { waitMs: tries.until - Date.now() }
      if (!PIN.test(pin) || !fits(pin, person.lock)) {
        const wrong = tries.wrong + 1
        this.tries.set(id, wrong < TRIES ? { wrong, until: 0 } : { wrong: 0, until: Date.now() + WAIT_MS })
        return wrong < TRIES ? { wrong: true } : { waitMs: WAIT_MS }
      }
      this.tries.delete(id)
    }
    return { token: this.start(id) }
  }
  private start(id: string) {
    const token = randomBytes(TOKEN_BYTES).toString('hex')
    this.sessions.set(token, id)
    return token
  }
  leave(token: string) { this.sessions.delete(token) }
  /** Who a token belongs to. Without one, it's Guest. */
  who(token = ''): string { return this.sessions.get(token) ?? GUEST.id }

  me(id: string): Me {
    const person = this.all.get(id)!
    return { ...this.card(person), chats: person.chats.map(({ id, title }) => ({ id, title })), favorites: person.favorites, folders: person.folders }
  }
  keep(id: string, favorites: Favorite[], folders: string[]) { this.save({ ...this.all.get(id)!, favorites, folders }) }
  chat(id: string, chat: string): Chat | null { return this.all.get(id)!.chats.find(c => c.id === chat) ?? null }

  startChat(id: string, question: string): Chat {
    const person = this.all.get(id)!
    const chat: Chat = { id: randomUUID(), title: question.slice(0, TITLE_LENGTH), turns: [] }
    person.chats.unshift(chat)
    this.save(person)
    return chat
  }
  /** Adds a turn to a chat, or replaces it when it was answered again. */
  addTurn(id: string, chatId: string, turn: Turn) {
    const person = this.all.get(id)!
    const turns = person.chats.find(c => c.id === chatId)?.turns
    if (!turns) return
    const at = turns.findIndex(t => t.id === turn.id)
    if (at < 0) turns.push(turn)
    else turns[at] = turn
    this.save(person)
  }
}
