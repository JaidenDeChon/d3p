/** Where the person is in the app, who they are, and what they have kept. */
import type { InjectionKey } from 'vue'
import { computed, inject, nextTick, reactive, ref } from 'vue'
import type { Collection, Device, Favorite, Me, PageCard, Person, ShelfId } from '../shared/api'
import { api } from './api'
import { useScreen } from './screen'
import { shelf } from './shelves'
import { useTalk } from './talk'

export type Place = 'ask' | 'library' | 'shelf' | 'collection' | 'page' | 'graph' | 'favorites'
/** A page that is open or about to be. Its shelf is known once it has loaded. */
export type OpenPage = Pick<PageCard, 'id' | 'title'> & Partial<PageCard> & { /** The words to scroll to. */ passage?: string }
interface Stop { place: Place, shelf: ShelfId | null, collection: string | null, page: OpenPage | null, chat: string | null }
type Crumb = { label: string, go?: () => void }

export const AUTO = 'Auto'
export const LIBRARY_ONLY = 'Library only'
const NOBODY: Me = { id: '', name: '', color: 'var(--mute)', locked: false, chats: [], favorites: [], folders: [] }
const START: Stop = { place: 'ask', shelf: null, collection: null, page: null, chat: null }

export function useDeck() {
  const screen = useScreen()
  const people = ref<Person[]>([])
  const me = ref<Me>(NOBODY)
  const unlocking = ref<Person | null>(null)
  const adding = ref(false)
  const collections = ref<Collection[] | null>(null)
  const device = ref<Device | null>(null)
  const talk = useTalk(screen, (chat) => { if (!me.value.chats.some(c => c.id === chat.id)) me.value.chats.unshift(chat) })

  const at = ref<Stop>({ ...START })
  const trail = ref<Stop[]>([])
  const steps = ref<1 | 2>(2)
  const model = ref(AUTO)
  const searching = ref(false)
  const startQuery = ref('')

  const on = (id: ShelfId) => collections.value?.filter(c => c.shelf === id) ?? []
  const collection = computed(() => collections.value?.find(c => c.id === at.value.collection) ?? null)

  /** The way here, one step at a time. The last one is where you are, so it has nowhere to go. */
  const crumbs = computed<Crumb[]>(() => {
    const { place, page } = at.value
    if (place === 'ask') return [{ label: me.value.chats.find(c => c.id === talk.chat.value)?.title ?? 'New chat' }]
    if (place === 'favorites') return [{ label: 'Favorites' }]
    const way: Crumb[] = [{ label: 'Library', go: () => go({ place: 'library' }) }]
    const where = at.value.shelf ?? collection.value?.shelf ?? page?.shelf
    if (where) way.push({ label: shelf(where).name, go: () => go({ place: 'shelf', shelf: where }) })
    if (place === 'collection' && collection.value) way.push({ label: collection.value.title })
    if (page) way.push({ label: page.title, go: () => go({ place: 'page', page }) })
    if (place === 'graph') way.push({ label: 'Links' })
    way.at(-1)!.go = undefined
    return way
  })
  const title = computed(() => crumbs.value.at(-1)!.label)

  function arrive() {
    if (!screen.roomy.value) screen.sideOpen.value = false
    screen.announce(title.value)
    nextTick(() => (document.querySelector<HTMLElement>('.starts-here:not([inert]) textarea') ?? screen.scroller.value)?.focus({ preventScroll: true }))
  }
  function show(stop: Stop) {
    at.value = stop
    // An answer keeps coming while its sources are being read.
    if (stop.place !== 'ask') { talk.hush(); screen.toTop() }
    else if (!stop.chat) talk.clear()
    else if (stop.chat !== talk.chat.value || !talk.turns.value.length) talk.open(stop.chat)
    arrive()
  }
  const here = (): Stop => ({ ...at.value, chat: talk.chat.value })
  function go(to: Partial<Stop> & { place: Place }) {
    trail.value.push(here())
    show({ ...START, ...to })
  }
  function back() { const last = trail.value.pop(); if (last) show(last) }
  const read = (page: OpenPage) => go({ place: 'page', page })

  function look(query = '') { startQuery.value = query; searching.value = true }
  function ask(question: string) {
    if (model.value === LIBRARY_ONLY) { talk.draft.value = ''; return look(question.trim()) }
    if (at.value.place !== 'ask') { trail.value.push(here()); at.value = { ...START, chat: talk.chat.value } }
    return talk.ask(question, chosen())
  }
  const chosen = () => (model.value === AUTO || model.value === LIBRARY_ONLY ? undefined : model.value)
  const guess = (turn: Parameters<typeof talk.guess>[0]) => talk.guess(turn, chosen())
  async function surprise(where: { shelf?: ShelfId, book?: string }) { read(await api.surprise(where)) }

  const isFavorite = (id: string) => me.value.favorites.some(f => f.id === id)
  const keep = () => api.keep(me.value.favorites, me.value.folders)
  function toggleFavorite(favorite: Omit<Favorite, 'folder'>) {
    const had = isFavorite(favorite.id)
    me.value.favorites = had ? me.value.favorites.filter(f => f.id !== favorite.id) : [...me.value.favorites, { ...favorite, folder: '' }]
    screen.announce(had ? 'Removed from favorites' : 'Added to favorites')
    return keep()
  }
  function move(favorite: Favorite, folder: string) {
    favorite.folder = folder
    screen.announce(`Moved to ${folder || 'no folder'}`)
    return keep()
  }
  function addFolder(name: string) {
    if (!name || me.value.folders.includes(name)) return
    me.value.folders.push(name)
    return keep()
  }
  const openFavorite = (f: Favorite) => (f.kind === 'page' ? read({ id: f.id, title: f.title, shelf: f.shelf }) : go({ place: 'ask', chat: f.id.split('/')[0] }))

  async function meet() { ({ people: people.value, me: me.value } = await api.people()) }
  async function arriveAs() {
    unlocking.value = null
    adding.value = false
    trail.value = []
    await meet()
    show({ ...START })
  }
  /** Switches to someone. Throws when the PIN is wrong, so the PIN box can say so. */
  async function enter(person: Person, pin?: string) { await api.open(person.id, pin); await arriveAs() }
  async function pick(person: Person) {
    if (person.id === me.value.id) return
    if (person.locked) unlocking.value = person
    else await enter(person)
  }
  async function add(name: string, pin: string) { await api.add(name, pin); await arriveAs() }
  async function check() { device.value = await api.device() }

  async function start() {
    await Promise.all([meet(), check(), api.collections().then((all) => { collections.value = all })])
  }

  return reactive({ ...screen, talk: reactive(talk), people, me, unlocking, adding, collections, collection, device, at, trail, steps, model, searching, startQuery, crumbs, title,
    on, go, back, read, look, ask, guess, surprise, isFavorite, toggleFavorite, move, addFolder, openFavorite, enter, pick, add, check, start })
}
export type Deck = ReturnType<typeof useDeck>
export const DECK: InjectionKey<Deck> = Symbol('deck')
export const deck = () => inject(DECK)!
