/**
 * What a touch does. Glass lights up from the point you touch, and whatever you press is pushed into the screen
 * on a live spring. The side you press goes deepest, and no part ever comes up past where it rests.
 * Where each number comes from is in docs/interface/look.md.
 */
/** Everything a person can press. New parts get the glow and the bounce just by being one of these. */
export const INTERACTIVE = 'button, a[href], summary, select, [role=button], [role=link], [role=tab], [role=switch], [role=checkbox], [role=radio], [role=option], [role^=menuitem]'
/** Links made of words have no surface to light, so they only change color and sink. Nuxt UI marks its own button-shaped links with data-slot. */
const TEXT_LINK = 'a[href]:not([data-slot], .skip)'
/** Places to type glow too, but stay put so the cursor does. The ask box lights up whole. */
const TYPED_IN = 'input, textarea'
const ASK_BOX = '.box'
const OFF = ':disabled, [aria-disabled=true], [data-disabled]'

/** A click is often over in 80 ms. The push always gets this long, so it can be seen. */
const SHORTEST_MS = 140
/** How far the middle goes in, and how much further the side you touch goes, in pixels. */
const DEPTH_PX = 30
const EDGE_PX = 22
const MOST_TILT = 16 * Math.PI / 180
/** The twist moves freely for this much of its range, then stiffens fast: this much more is all that's left. */
const TWISTS_FREELY = .5
const GIVES_AFTER = .125
const PERSPECTIVE_PX = 500
/** Parts up to this short a side move the full distance. Bigger ones move less, or a card would swing like a door. */
const CONTROL_PX = 64
const LEAST_SHARE = .3
/** Konsta UI's glow fades to nothing at this share of the corner to corner length of what it lights. */
const GLOW_REACH = Math.SQRT1_2
const GLOW_LEAST_PX = 80
const MIDDLE = .5

/**
 * The light is fixed above and in front, 30 degrees up. A part that tips turns its face toward that light or away from it,
 * so the whole face gets lighter or darker together, and no edge ever throws a shadow inward.
 */
const LIGHT_UP = .5
const LIGHT_FRONT = Math.sqrt(1 - LIGHT_UP ** 2)
/** How strongly the turned face shows, as white or black laid over it. */
const FACE_SHOWS = 1.1
/** Deeper in the screen, a little less light arrives. The side that goes deepest gets the least. */
const DEEP_DIMS = .03
const DEEP_SIDE_DIMS = .05
/** The lip nearest the light brightens as it turns to it, and the far lip dims by the same share. */
const LIP_TURNS = 3
/** The closer a part is to what is behind it, the smaller and tighter its shadow. */
const SHADOW_CLOSES = .6

/** Going in, it gives a little too far and settles, so the bounce happens inside the screen. */
const PUSH = { duration: .2, bounce: .4 }
/** Coming back, it eases up to flat. It must never rise toward the person. */
const LET_GO = { duration: .4, bounce: .2 }
/** Longer than the fade in depth.css, so the light is out before it is taken away. */
const GONE_MS = 400
const STEP_S = .002
const LONGEST_FRAME_S = .05
/** Small enough that stopping can't be seen. */
const STILL = .01

interface Spring { at: number, speed: number, to: number }
interface Body { in: Spring, x: Spring, y: Spring, mostX: number, mostY: number, share: number, feel: typeof PUSH, catcher?: HTMLElement, face?: HTMLElement }

const spring = (): Spring => ({ at: 0, speed: 0, to: 0 })
const clamp = (n: number, most: number) => Math.max(-most, Math.min(most, n))

/** One step of a weight on a spring, mass 1, with Apple's formulas for stiffness and damping. */
function pull(s: Spring, { duration, bounce }: typeof PUSH) {
  const pace = 2 * Math.PI / duration
  s.speed += (pace ** 2 * (s.to - s.at) - 2 * (1 - bounce) * pace * s.speed) * STEP_S
  s.at += s.speed * STEP_S
}

/** How far a part really twists: one to one up to halfway, then hardly any more however hard it is pushed. */
export function stiffen(angle: number, most: number) {
  const free = most * TWISTS_FREELY
  const left = most * GIVES_AFTER
  const over = Math.abs(angle) - free
  return over <= 0 ? angle : Math.sign(angle) * (free + left * (1 - Math.exp(-over / left)))
}

const bodies = new Map<HTMLElement, Body>()
let last = 0
let running = false

function frame(now: number) {
  const steps = Math.round(Math.min((now - last) / 1000, LONGEST_FRAME_S) / STEP_S)
  last = now
  for (const [el, body] of bodies) {
    const parts = [body.in, body.x, body.y]
    for (let i = 0; i < steps; i++) parts.forEach(s => pull(s, body.feel))
    const still = parts.every(s => s.to === 0 && Math.abs(s.at) < STILL && Math.abs(s.speed) < STILL)
    if (still || !el.isConnected) {
      bodies.delete(el)
      body.face?.remove()
      el.style.transform = el.style.display = ''
      for (const name of ['--near', '--far', '--up']) el.style.removeProperty(name)
      delete el.dataset.moving
    }
    else {
      // The part shrinks away from the pointer, so an unseen edge grows to fill its old outline and the click still lands.
      if (body.catcher) body.catcher.style.inset = `${-Math.max(0, body.in.at) * body.share * (DEPTH_PX + EDGE_PX) / PERSPECTIVE_PX * MIDDLE * 100}%`
      const depth = Math.max(0, body.in.at)
      const [x, y] = [stiffen(body.x.at, body.mostX), stiffen(body.y.at, body.mostY)]
      el.style.transform = `perspective(${PERSPECTIVE_PX}px) translateZ(${-depth * body.share * DEPTH_PX}px) rotateX(${x}rad) rotateY(${y}rad)`
      paint(el, body.face, depth * body.share, x, y)
    }
  }
  running = bodies.size > 0
  if (running) requestAnimationFrame(frame)
}
function run() {
  if (running) return
  running = true
  last = performance.now()
  requestAnimationFrame(frame)
}

/** What the light does to a part at this depth and angle. Angles are as drawn: x tips the top away, y tips the right side away. */
export function lit(depth: number, x: number, y: number) {
  const facing = (LIGHT_UP * Math.sin(x) + LIGHT_FRONT * Math.cos(x)) * Math.cos(y) - LIGHT_FRONT
  const turned = LIP_TURNS * Math.sin(x)
  const share = Math.min(1, Math.hypot(x, y) / (MOST_TILT * TWISTS_FREELY))
  return {
    face: facing * FACE_SHOWS - depth * DEEP_DIMS,
    /** Which way the deep side lies, as a CSS gradient angle: 0 is the top, 90 the right. */
    deepest: Math.atan2(y, x) * 180 / Math.PI,
    deep: share * depth * DEEP_SIDE_DIMS,
    near: Math.max(0, 1 + turned),
    far: Math.max(0, 1 - turned),
    up: 1 - depth * SHADOW_CLOSES,
  }
}
function paint(el: HTMLElement, face: HTMLElement | undefined, depth: number, x: number, y: number) {
  const light = lit(depth, x, y)
  el.style.setProperty('--near', light.near.toFixed(3))
  el.style.setProperty('--far', light.far.toFixed(3))
  el.style.setProperty('--up', light.up.toFixed(3))
  if (!face) return
  const flat = `rgb(${light.face > 0 ? '255 255 255' : '0 0 0'} / ${Math.abs(light.face).toFixed(3)})`
  face.style.background = `linear-gradient(${light.deepest.toFixed(1)}deg, transparent, rgb(0 0 0 / ${light.deep.toFixed(3)})), linear-gradient(${flat} 0 0)`
}
/** The rounded shape a part shows. Some parts draw it on ::before and stay square themselves. */
function corners(el: HTMLElement) {
  const own = getComputedStyle(el).borderRadius
  return parseFloat(own) ? own : getComputedStyle(el, '::before').borderRadius
}

type Point = { clientX: number, clientY: number }
/** The box before any push, so a tilt never feeds back into itself. */
const boxes = new WeakMap<HTMLElement, DOMRect>()

/** Pushes down at a point. Off centre, the near side goes in deepest. EDGE_PX stays under DEPTH_PX, so the far side still sinks. */
function lean(el: HTMLElement, at?: Point) {
  const box = boxes.get(el)!
  const side = at && box.width ? clamp(((at.clientX - box.left) / box.width - MIDDLE) * 2, 1) : 0
  const end = at && box.height ? clamp(((at.clientY - box.top) / box.height - MIDDLE) * 2, 1) : 0
  const body = bodies.get(el)!
  const shorter = Math.min(box.width, box.height)
  body.share = Math.max(LEAST_SHARE, Math.min(1, CONTROL_PX / (shorter || CONTROL_PX)))
  const tilt = (length: number) => Math.min(Math.atan2(EDGE_PX * body.share, length / 2), MOST_TILT)
  body.in.to = 1
  body.mostY = tilt(box.width)
  body.mostX = tilt(Math.max(box.height, box.width / 2))
  body.y.to = side * body.mostY
  body.x.to = -end * body.mostX
}

/** A soft light inside one element. It is added when needed, so no part has to be built for it. */
class Glow {
  readonly of: HTMLElement
  readonly host: HTMLElement
  private readonly box: DOMRect
  private readonly clip = document.createElement('span')
  private readonly spot = document.createElement('i')

  constructor(of: HTMLElement) {
    this.of = of
    const typed = of.matches(TYPED_IN)
    this.host = typed ? of.parentElement! : of
    this.box = boxes.get(of) ?? of.getBoundingClientRect()
    const reach = Math.max(Math.hypot(this.box.width, this.box.height) * GLOW_REACH, GLOW_LEAST_PX)
    this.clip.className = `glow${typed ? ' over' : ''}`
    this.clip.ariaHidden = 'true'
    this.clip.style.borderRadius = corners(of)
    this.spot.style.cssText = `width:${reach * 2}px;height:${reach * 2}px;margin:${-reach}px`
    if (getComputedStyle(this.host).position === 'static') this.host.style.position = 'relative'
    this.host.dataset.glows = ''
    this.clip.append(this.spot)
    this.host.append(this.clip)
  }
  show(how: 'hover' | 'touch', at?: Point) {
    const { left, top, width, height } = this.box
    this.spot.style.translate = `${at ? at.clientX - left : width * MIDDLE}px ${at ? at.clientY - top : height * MIDDLE}px`
    // Reading the style first lets the light fade in from nothing.
    if (!this.clip.dataset.lit) getComputedStyle(this.clip).opacity
    this.clip.dataset.lit = how
  }
  hide() {
    delete this.clip.dataset.lit
    setTimeout(() => this.clip.remove(), GONE_MS)
  }
}

export function startPresses() {
  const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let down: HTMLElement | null = null
  let glow: Glow | null = null
  let touching = false
  let edge: HTMLElement | null = null
  let since = 0

  const find = (target: EventTarget | null, what: string) => (target as Element | null)?.closest?.<HTMLElement>(what) ?? null

  function light(target: EventTarget | null, how: 'hover' | 'touch', at?: Point) {
    const el = find(target, INTERACTIVE) ?? find(target, ASK_BOX) ?? find(target, TYPED_IN)
    if (glow && (glow.of !== el || !glow.host.isConnected)) dark()
    if (!el || el.matches(OFF) || el.matches(TEXT_LINK)) return
    glow ??= new Glow(el)
    glow.show(how, at)
    touching = how === 'touch'
  }
  function dark() {
    glow?.hide()
    glow = null
    touching = false
  }

  function press(target: EventTarget | null, at?: Point) {
    since = performance.now()
    const el = find(target, INTERACTIVE)
    const works = el && !el.matches(OFF)
    if (works) {
      if (!bodies.has(el)) boxes.set(el, el.getBoundingClientRect())
      el.dataset.pressed = ''
      down = el
    }
    light(target, 'touch', at)
    if (!works || still?.matches) return
    if (getComputedStyle(el).display === 'inline') {
      if (el.getClientRects().length > 1) return // a link broken over two lines can't tip as one piece
      el.style.display = 'inline-block'
    }
    el.dataset.moving = ''
    edge?.remove()
    edge = document.createElement('i')
    edge.ariaHidden = 'true'
    edge.style.cssText = 'position:absolute;inset:0'
    el.append(edge)
    let face = bodies.get(el)?.face
    if (!face && !el.matches(TEXT_LINK)) {
      face = document.createElement('span')
      face.className = 'plane'
      face.ariaHidden = 'true'
      face.style.borderRadius = corners(el)
      el.append(face)
    }
    bodies.set(el, { in: spring(), x: spring(), y: spring(), mostX: 0, mostY: 0, share: 1, ...bodies.get(el), feel: PUSH, catcher: edge, face })
    lean(el, at)
    run()
  }
  function release(event: Event) {
    // Focus moving between parts of the page also fires blur; only leaving the window ends a press.
    if (event.type === 'blur' && event.target !== window) return
    if (!down && !touching) return
    const [pressed, catcher] = [down, edge]
    const stays = event.type === 'pointerup' && (event as PointerEvent).pointerType === 'mouse'
    down = null
    touching = false
    setTimeout(() => {
      catcher?.remove()
      if (pressed && pressed !== down) {
        delete pressed.dataset.pressed
        const body = bodies.get(pressed)
        if (body) { body.feel = LET_GO; body.in.to = body.x.to = body.y.to = 0 }
      }
      if (down || touching) return
      if (stays) glow?.show('hover', event as PointerEvent)
      else dark()
    }, Math.max(0, SHORTEST_MS - (performance.now() - since)))
  }

  addEventListener('pointermove', (e) => {
    if (down && e.buttons) {
      light(down, 'touch', e)
      if (bodies.has(down)) lean(down, e)
    }
    else if (e.pointerType !== 'touch') light(e.target, touching ? 'touch' : 'hover', e)
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { if (!down) dark() })
  addEventListener('pointerdown', (e) => { if (e.button === 0) press(e.target, e) }, true)
  for (const end of ['pointerup', 'pointercancel', 'dragstart', 'blur', 'keyup']) addEventListener(end, release, true)
  addEventListener('keydown', (e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ') && !(e.target as Element).matches?.(TYPED_IN)) press(e.target) }, true)
}
