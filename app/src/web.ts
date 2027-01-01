/** Places a page's links: the page in the middle, its links around it, and their links outside those, each beside its parent. */
import type { Graph } from '../shared/api'

export type Spot = Graph['spots'][number] & { x: number, y: number }

/** How far out each ring sits, as a share of the room, and a little lift to clear the buttons below. */
const REACH = { x: [0, .23, .41], y: [0, .25, .42] }
const CENTER = .5
const LIFT = .03
const FULL_TURN = 2 * Math.PI
const TOP = -Math.PI / 2

export function layOut({ spots, lines }: Graph): { spots: Spot[], lines: [Spot, Spot][] } {
  const place = (spot: Graph['spots'][number], turn: number): Spot => {
    const angle = FULL_TURN * turn + TOP
    return { ...spot, x: CENTER + REACH.x[spot.step] * Math.cos(angle), y: CENTER - LIFT + REACH.y[spot.step] * Math.sin(angle) }
  }
  const inner = spots.filter(s => s.step === 1)
  const outer = inner.map(n => spots.filter(s => s.step === 2 && s.parent === n.id))
  /** A page with more links gets a wider slice. */
  const shares = outer.map(o => Math.max(1, o.length))
  const whole = shares.reduce((a, b) => a + b, 0)
  const placed = spots.filter(s => s.step === 0).map(s => place(s, 0))
  let used = 0
  inner.forEach((n, i) => {
    placed.push(place(n, (used + shares[i] / 2) / whole))
    outer[i].forEach((o, k) => placed.push(place(o, (used + (k + .5) * shares[i] / outer[i].length) / whole)))
    used += shares[i]
  })
  const at = new Map(placed.map(s => [s.id, s]))
  return { spots: placed, lines: lines.flatMap(([a, b]): [Spot, Spot][] => (at.has(a) && at.has(b) ? [[at.get(a)!, at.get(b)!]] : [])) }
}
