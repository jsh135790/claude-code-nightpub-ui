import { SIGN_ROWS } from './sign-cells'

/**
 * The pixel town both pixel scenes stand on: a low row of houses along the
 * bottom edge and, in the bottom right corner, the tavern whose sign is the
 * NightPub mark. By night its windows are lit and some waver; by day they are
 * panes of glass and hold still. The sign glows low and lights up when the
 * scene says something crossed the sky.
 *
 * Everything is a box on a 4 px grid, except the sign, which is finer.
 */

/** A number as short as SVG takes it: one decimal, no leading zero. */
export function num(value: number, digits = 1): string {
  let text = value.toFixed(digits)

  if (text.includes('.')) {
    text = text.replace(/0+$/, '').replace(/\.$/, '')
  }

  if (text === '-0') {
    return '0'
  }

  return text.replace(/^(-?)0\./, '$1.')
}

/** A box as path data, so many boxes are one path. */
export function box(x: number, y: number, width: number, height: number): string {
  return `M${num(x)} ${num(y)}h${num(width)}v${num(height)}h${num(-width)}z`
}

/** A small picture of `#` pixels as path data, its top left at (x, y). */
export function sprite(rows: readonly string[], x: number, y: number, pixel: number): string {
  let d = ''

  rows.forEach((row, r) => {
    let start = -1

    for (let c = 0; c <= row.length; c += 1) {
      const isOn = row[c] === '#'

      if (isOn && start === -1) {
        start = c
      }

      if (!isOn && start !== -1) {
        d += box(x + start * pixel, y + r * pixel, (c - start) * pixel, pixel)
        start = -1
      }
    }
  })

  return d
}

// The moon's disc, and by day the sun's: 4 px steps, 56 by 48, this far from
// the right and top edges.
export const DISC = { width: 56, height: 48, right: 72, top: 40 }
export const DISC_PATH =
  box(16, 0, 24, 4) + box(8, 4, 40, 4) + box(4, 8, 48, 8) + box(0, 16, 56, 16) + box(4, 32, 48, 8) + box(8, 40, 40, 4) + box(16, 44, 24, 4)

// ── the town ──────────────────────────────────────────────────────────────

type House = {
  x: number
  width: number
  height: number
  /** A narrower storey on top: its inset from the house's left, its width and height. */
  roof?: readonly [number, number, number]
  /** On the roof: its inset from the house's left, its width and height. */
  chimney?: readonly [number, number, number]
}

/** A window: its left, how far its top is above the ground, its size, and whether it wavers by night. */
type Pane = { x: number; top: number; size: number; wavers: boolean }

// One block of town, 640 px of it. The town is this block and its mirror
// image by turns, so no two neighbours along the edge are alike.
const BLOCK = 640
const BLOCKS = 6
const HOUSES: readonly House[] = [
  { x: 0, width: 56, height: 48, roof: [8, 40, 8] },
  { x: 56, width: 40, height: 32 },
  { x: 96, width: 48, height: 64, roof: [8, 32, 8], chimney: [32, 8, 12] },
  { x: 144, width: 64, height: 40 },
  { x: 208, width: 40, height: 56, roof: [8, 24, 8] },
  { x: 248, width: 72, height: 28 },
  { x: 320, width: 48, height: 52, roof: [8, 32, 8] },
  { x: 368, width: 56, height: 36 },
  { x: 424, width: 40, height: 60, roof: [8, 24, 8], chimney: [16, 8, 8] },
  { x: 464, width: 48, height: 32 },
  { x: 512, width: 56, height: 44, roof: [8, 40, 8] },
  { x: 568, width: 72, height: 36 },
]
const PANES: readonly Pane[] = [
  { x: 12, top: 36, size: 8, wavers: false },
  { x: 32, top: 36, size: 8, wavers: true },
  { x: 108, top: 52, size: 8, wavers: false },
  { x: 124, top: 32, size: 8, wavers: false },
  { x: 172, top: 28, size: 8, wavers: true },
  { x: 220, top: 44, size: 8, wavers: false },
  { x: 332, top: 40, size: 8, wavers: false },
  { x: 436, top: 48, size: 8, wavers: true },
  { x: 524, top: 32, size: 8, wavers: false },
  { x: 600, top: 24, size: 8, wavers: true },
]
// A wavering window goes dim for a moment every so many seconds, each group
// in its own time. The last one is the tavern's.
const WAVERS = [
  { clock: 'npwa', seconds: 9, first: 7.7 },
  { clock: 'npwb', seconds: 13, first: 3.2 },
  { clock: 'npwc', seconds: 17, first: 11.9 },
  { clock: 'npwd', seconds: 23, first: 16.4 },
] as const
const TAVERN_WAVER = { clock: 'npwe', seconds: 19, first: 5.5 } as const
const WAVER_SECONDS = 0.7

/** The town's roofs as one path, and its windows: the steady ones, then each wavering group. */
function town(): { roofs: string; steady: string; wavering: string[] } {
  let roofs = ''
  let steady = ''
  const wavering = WAVERS.map(() => '')

  for (let k = 0; k < BLOCKS; k += 1) {
    const isMirrored = k % 2 === 1
    // Where a box of the block stands in this copy of it.
    const at = (x: number, width: number) => k * BLOCK + (isMirrored ? BLOCK - x - width : x)

    for (const house of HOUSES) {
      roofs += box(at(house.x, house.width), -house.height, house.width, house.height)
      let top = house.height

      if (house.roof !== undefined) {
        const [inset, width, height] = house.roof
        top += height
        roofs += box(at(house.x + inset, width), -top, width, height)
      }

      if (house.chimney !== undefined) {
        const [inset, width, height] = house.chimney
        roofs += box(at(house.x + inset, width), -top - height, width, height)
      }
    }

    PANES.forEach((pane, i) => {
      const d = box(at(pane.x, pane.size), -pane.top, pane.size, pane.size)

      if (pane.wavers) {
        const group = (i + k) % WAVERS.length
        wavering[group] = `${wavering[group] ?? ''}${d}`
      } else {
        steady += d
      }
    })
  }

  return { roofs, steady, wavering }
}

/** A light that goes dim for a moment and comes back, over and over: two steps, nothing between. */
function waver(light: { clock: string; seconds: number; first: number }): string {
  return `<set id="${light.clock}" attributeName="fill-opacity" to=".25" begin="${light.first}s;${light.clock}.begin+${light.seconds}s" dur="${WAVER_SECONDS}s"/>`
}

// The tavern, in px from the bottom right corner: its wall, three steps of
// roof, a chimney, two windows, a door with a lamp, and a sign on a bracket
// on the side nearer the corner, where nothing of the app stands before it.
const TAVERN = { right: 104, width: 136, height: 80 }
const SIGN_PIXEL = 2
const SIGN_PAD = 4
// Smoke: seven places up from the chimney, thinner the higher. Every third
// one shows, and which third moves on a place every PUFF_SECONDS, so the
// puffs climb a step at a time.
const PUFF_PLACES = 7
const PUFF_TURNS = 3
const PUFF_SECONDS = 2
// The sign's glow: how bright it rests, the half step, and how long an
// event's light lasts, a step up at its start and a step down at its end.
const GLOW = { rest: '.55', half: '.78', seconds: 5, step: 0.35 } as const

/**
 * The town's colours. `windows` says the hour: `lit` is a night's warm light,
 * which also lights the door lamp; `glass` is a day's panes, the lamp out.
 */
export type TownInput = {
  /** The houses, and the plain house behind the sign. */
  town: string
  /** The tavern's wall, roof and the sign's board. */
  tavern: string
  /** The tavern's door, and the sign's face. */
  dark: string
  /** The mark on the sign: the look's accent. */
  sign: string
  /** Chimney smoke. */
  smoke: string
  windows: { lit: string } | { glass: string }
}

/** The houses along the bottom edge. */
export function townSvg(input: TownInput): string {
  const { roofs, steady, wavering } = town()
  const windows =
    'lit' in input.windows
      ? `<g fill="${input.windows.lit}" fill-opacity=".7">` +
        `<path d="${steady}"/>` +
        wavering.map((d, i) => `<path fill-opacity=".7" d="${d}">${waver(WAVERS[i] ?? WAVERS[0])}</path>`).join('') +
        `</g>`
      : `<path fill="${input.windows.glass}" d="${steady}${wavering.join('')}"/>`

  return (
    `<svg x="0" y="100%" width="100%" height="1" overflow="visible">` +
    `<path fill="${input.town}" d="${roofs}"/>` +
    windows +
    `</svg>`
  )
}

/**
 * The tavern in the bottom right corner. `events` are the begin values the
 * sign lights on: `start` as something sets out across the sky, `full` a
 * moment later.
 */
export function tavernSvg(input: TownInput, events: { start: string; full: string }): string {
  const left = -(TAVERN.right + TAVERN.width)
  const wall =
    box(left, -TAVERN.height, TAVERN.width, TAVERN.height) +
    box(left - 8, -TAVERN.height - 8, TAVERN.width + 16, 8) +
    box(left + 8, -TAVERN.height - 16, TAVERN.width - 16, 8) +
    box(left + 24, -TAVERN.height - 24, TAVERN.width - 48, 8) +
    box(left + 96, -TAVERN.height - 44, 12, 20) +
    // The bracket the sign hangs from.
    box(left + TAVERN.width, -72, 48, 4)
  const side = SIGN_ROWS.length * SIGN_PIXEL + 2 * SIGN_PAD
  const boardLeft = left + TAVERN.width + 6
  const boardTop = -62
  const board = box(boardLeft, boardTop, side, side) + box(boardLeft + 8, -68, 2, 6) + box(boardLeft + side - 10, -68, 2, 6)
  const face = box(boardLeft + 2, boardTop + 2, side - 4, side - 4)
  // A plain house behind the sign. The town is laid from the left and the
  // tavern from the right, so which of the town's windows would stand half
  // behind the board changes with the window's width: this one has none.
  const backing = box(left + TAVERN.width, -56, side + 10, 56)
  const smokeLeft = left + 100
  const smokeTop = -TAVERN.height - 52
  const turnSeconds = PUFF_TURNS * PUFF_SECONDS
  const puffs = Array.from({ length: PUFF_PLACES }, (_, i) => {
    const turn = i % PUFF_TURNS
    const clockId = `nps${turn}`
    // A turn's first place is its clock. The first turn has none: it is what
    // stands when nothing moves, and hides while the others show.
    const id = i < PUFF_TURNS ? ` id="${clockId}"` : ''
    const begin = i < PUFF_TURNS ? `${turn * PUFF_SECONDS}s;${clockId}.begin+${turnSeconds}s` : `${clockId}.begin`
    const step =
      turn === 0
        ? `<set attributeName="visibility" to="hidden" begin="nps1.begin" dur="${(PUFF_TURNS - 1) * PUFF_SECONDS}s"/>`
        : `<set${id} attributeName="visibility" to="visible" begin="${begin}" dur="${PUFF_SECONDS}s"/>`

    return (
      `<rect x="${num(smokeLeft + Math.floor(i / 2) * 4)}" y="${num(smokeTop - i * 4)}" width="4" height="4" fill-opacity="${num(0.32 * (1 - i / PUFF_PLACES), 2)}" visibility="${turn === 0 ? 'visible' : 'hidden'}">` +
      step +
      `</rect>`
    )
  }).join('')
  const door = box(left + 60, -40, 20, 40)
  const lamp = box(left + 84, -48, 4, 4)
  const isLit = 'lit' in input.windows
  const windows =
    'lit' in input.windows
      ? `<g fill="${input.windows.lit}" fill-opacity=".7">` +
        `<path d="${box(left + 16, -60, 16, 16)}"/>` +
        `<path fill-opacity=".7" d="${box(left + 104, -60, 16, 16)}">${waver(TAVERN_WAVER)}</path>` +
        `</g>`
      : `<path fill="${input.windows.glass}" d="${box(left + 16, -60, 16, 16)}${box(left + 104, -60, 16, 16)}"/>`

  return (
    `<svg class="np-far" x="100%" y="100%" width="1" height="1" overflow="visible">` +
    `<path fill="${input.town}" d="${backing}"/>` +
    `<path fill="${input.tavern}" d="${wall}${board}"/>` +
    // By day the lamp is out: a dark box beside the door.
    `<path fill="${input.dark}" d="${door}${face}${isLit ? '' : lamp}"/>` +
    windows +
    // The sign, and by night the door lamp, glow low and light up when
    // something crosses the sky: up two steps and down two, the later step
    // over the earlier.
    `<g fill-opacity="${GLOW.rest}">` +
    `<set attributeName="fill-opacity" to="${GLOW.half}" begin="${events.start}" dur="${GLOW.seconds}s"/>` +
    `<set attributeName="fill-opacity" to="1" begin="${events.full}" dur="${num(GLOW.seconds - 2 * GLOW.step, 2)}s"/>` +
    `<path fill="${input.sign}" d="${sprite(SIGN_ROWS, boardLeft + SIGN_PAD, boardTop + SIGN_PAD, SIGN_PIXEL)}"/>` +
    ('lit' in input.windows ? `<path fill="${input.windows.lit}" d="${lamp}"/>` : '') +
    `</g>` +
    `<g fill="${input.smoke}">${puffs}</g>` +
    `</svg>`
  )
}

/** The glow's two steps for a set of event clocks: each clock's begin, and a moment after it. */
export function glowOn(clocks: readonly string[]): { start: string; full: string } {
  return {
    start: clocks.map(clock => `${clock}.begin`).join(';'),
    full: clocks.map(clock => `${clock}.begin+${GLOW.step}s`).join(';'),
  }
}
