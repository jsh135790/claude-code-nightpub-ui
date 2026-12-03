import { DISC, DISC_PATH, box, glowOn, num, sprite, tavernSvg, townSvg } from './pixel-town'

/**
 * The pixel day: the pixel night's town by daylight. A pale sky that fades
 * into the page, a sun where the moon stands, a few clouds that hold still,
 * and the same houses and tavern with their windows as panes of glass. About
 * once a minute something crosses the sky, a flock of birds or a cloud that
 * drifts over the sun, and the sign lights for a moment.
 *
 * Like the night, one SVG that runs no script and needs no font or picture,
 * every part a box on a grid. Between events only the smoke moves, in steps.
 */
export type PixelDayInput = {
  /** What the day lies on, and where the sky fades to: the look's page colour. */
  ground: string
  /** The top of the sky: the page with a little of the look's cool colour in it. */
  sky: string
  /** The sun: the look's warm colour, laid on faint. */
  sun: string
  /** The clouds: the whitest of the look's surfaces. */
  cloud: string
  /** The clouds' undersides. */
  cloudShade: string
  /** The birds: the look's quieter text colour. */
  bird: string
  /** The houses: a step darker than the ground. */
  town: string
  /** The tavern: a step darker than the town. */
  tavern: string
  /** The tavern's door, the lamp that is out, and the sign's face. */
  dark: string
  /** The windows by day. */
  glass: string
  /** The mark on the sign: the look's accent. */
  sign: string
  /** Chimney smoke. */
  smoke: string
  /** Seconds to the first event and between events. */
  event?: { first: number; every: number }
}

// ── the sky ───────────────────────────────────────────────────────────────

/**
 * A cloud as rows of 4 px pixels: `#` its body, `=` its shade. The shade is
 * the cloud's flat underside, so it reads as a cloud on a sky barely darker
 * than its body.
 */
const CLOUDS = {
  long: [
    '......####......',
    '...#########....',
    '.#############..',
    '################',
    '.==============.',
  ],
  small: [
    '...####....',
    '.########..',
    '###########',
    '.=========.',
  ],
  big: [
    '.......####.........',
    '....##########......',
    '..###############...',
    '.##################.',
    '####################',
    '.==================.',
  ],
} as const

// The clouds that hold still, placed by percent so they fill a window of any
// size, clear of the sun in the top right corner.
const STILL_CLOUDS = [
  { shape: CLOUDS.long, x: 6, y: 11 },
  { shape: CLOUDS.small, x: 31, y: 6 },
  { shape: CLOUDS.long, x: 50, y: 19 },
  { shape: CLOUDS.small, x: 19, y: 29 },
] as const

/** A cloud's body and shade as two paths, its top left at (x, y). */
function cloud(rows: readonly string[], x: number, y: number, input: PixelDayInput): string {
  const body = rows.map(row => row.replaceAll('=', '.'))
  const shade = rows.map(row => row.replaceAll('#', '.').replaceAll('=', '#'))

  return `<path fill="${input.cloud}" d="${sprite(body, x, y, 4)}"/><path fill="${input.cloudShade}" d="${sprite(shade, x, y, 4)}"/>`
}

// The sun's rays: short strokes of 4 px around its disc, straight and slanted.
const SUN_RAYS =
  box(26, -16, 4, 8) +
  box(26, 56, 4, 8) +
  box(-16, 22, 8, 4) +
  box(64, 22, 8, 4) +
  box(2, -2, 4, 4) +
  box(-2, -6, 4, 4) +
  box(50, -2, 4, 4) +
  box(54, -6, 4, 4) +
  box(2, 46, 4, 4) +
  box(-2, 50, 4, 4) +
  box(50, 46, 4, 4) +
  box(54, 50, 4, 4)

// A bird, 3 px pixels: its wings up, then down.
const WINGS_UP = ['#...#', '.#.#.', '..#..']
const WINGS_DOWN = ['..#..', '.#.#.', '#...#']
// The flock's places in a loose V, the leader first and the rest behind it,
// since it flies to the left.
const FLOCK = [
  [0, 0],
  [22, -10],
  [24, 10],
  [44, -18],
  [48, 16],
] as const
// The flock's way, in px from the top right corner: in from past the edge,
// below the sun and across the sky. Its seconds on the way, and a wingbeat.
const FLOCK_FROM = { x: 40, y: 120 }
const FLOCK_TO = { x: -620, y: 76 }
const FLOCK_SECONDS = 11
const FLOCK_BEAT = 0.5
const FLOCK_BEATS = Math.ceil(FLOCK_SECONDS / FLOCK_BEAT)

// The cloud that drifts over the sun, in px from the top right corner: from
// past the edge, across the sun's face, and on, slowly.
const DRIFT_FROM = { x: 24, y: DISC.top + 14 }
const DRIFT_TO = { x: -(DISC.right + DISC.width + 160), y: DISC.top + 14 }
const DRIFT_SECONDS = 16

// ── the scene ─────────────────────────────────────────────────────────────

/** The whole scene for one palette. The same input gives the same text. */
export function buildPixelDay(input: PixelDayInput): string {
  const { first, every } = input.event ?? { first: 8, every: 60 }
  // Two events a round: the flock, then the cloud over the sun.
  const cycle = 2 * every
  // A clock's id has no hyphen: in a begin value a hyphen starts a negative offset.
  const clock = (k: number) => `npe${k}`
  const starts = (k: number) => `${num(first + k * every, 2)}s;${clock(k)}.begin+${cycle}s`

  // In a narrow box the sun and the tavern would stand behind the words.
  const style = '@media (max-width:760px){.np-far{display:none}}'

  // A gradient runs left to right; turned a quarter, it runs top to bottom.
  const sky =
    `<linearGradient id="np-sky" gradientTransform="rotate(90)">` +
    `<stop offset="0" stop-color="${input.sky}"/><stop offset=".72" stop-color="${input.ground}"/>` +
    `</linearGradient>`

  const clouds = STILL_CLOUDS.map(
    still => `<svg x="${still.x}%" y="${still.y}%" width="1" height="1" overflow="visible">${cloud(still.shape, 0, 0, input)}</svg>`,
  ).join('')

  // Every other bird beats out of step with its neighbours, so the flock
  // never flaps as one.
  const wings = (frame: readonly string[], phase: number) =>
    FLOCK.filter((_, i) => i % 2 === phase)
      .map(([x, y]) => sprite(frame, x, y, 3))
      .join('')
  const flap = (frame: readonly string[], phase: number, values: string, isShown: boolean) =>
    `<path d="${wings(frame, phase)}" visibility="${isShown ? 'visible' : 'hidden'}">` +
    `<animate attributeName="visibility" values="${values}" calcMode="discrete" dur="${FLOCK_BEAT}s" repeatCount="${FLOCK_BEATS}" begin="${clock(0)}.begin"/>` +
    `</path>`
  const flock =
    `<g fill="${input.bird}" visibility="hidden" transform="translate(${FLOCK_FROM.x} ${FLOCK_FROM.y})">` +
    `<set id="${clock(0)}" attributeName="visibility" to="visible" begin="${starts(0)}" dur="${FLOCK_SECONDS}s"/>` +
    `<animateTransform attributeName="transform" type="translate" values="${FLOCK_FROM.x} ${FLOCK_FROM.y};${FLOCK_TO.x} ${FLOCK_TO.y}" dur="${FLOCK_SECONDS}s" begin="${clock(0)}.begin"/>` +
    flap(WINGS_UP, 0, 'visible;hidden', true) +
    flap(WINGS_DOWN, 0, 'hidden;visible', false) +
    flap(WINGS_DOWN, 1, 'visible;hidden', true) +
    flap(WINGS_UP, 1, 'hidden;visible', false) +
    `</g>`

  const drift =
    `<g visibility="hidden" transform="translate(${DRIFT_FROM.x} ${DRIFT_FROM.y})">` +
    `<set id="${clock(1)}" attributeName="visibility" to="visible" begin="${starts(1)}" dur="${DRIFT_SECONDS}s"/>` +
    `<animateTransform attributeName="transform" type="translate" values="${DRIFT_FROM.x} ${DRIFT_FROM.y};${DRIFT_TO.x} ${DRIFT_TO.y}" dur="${DRIFT_SECONDS}s" begin="${clock(1)}.begin"/>` +
    cloud(CLOUDS.big, 0, 0, input) +
    `</g>`

  const sunLeft = -(DISC.right + DISC.width)
  const sun =
    `<svg class="np-far" x="100%" y="0" width="1" height="1" overflow="visible">` +
    `<g fill="${input.sun}" transform="translate(${sunLeft} ${DISC.top})">` +
    `<path fill-opacity=".38" d="${DISC_PATH}"/>` +
    `<path fill-opacity=".26" d="${SUN_RAYS}"/>` +
    `</g>` +
    drift +
    flock +
    `</svg>`

  const town = {
    town: input.town,
    tavern: input.tavern,
    dark: input.dark,
    sign: input.sign,
    smoke: input.smoke,
    windows: { glass: input.glass },
  }

  return (
    // Every edge is a pixel's: none of them is smoothed.
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" color="${input.bird}" shape-rendering="crispEdges">` +
    `<style>${style}</style>` +
    `<defs>${sky}</defs>` +
    `<rect width="100%" height="100%" fill="${input.ground}"/>` +
    `<rect width="100%" height="100%" fill="url(#np-sky)"/>` +
    clouds +
    sun +
    townSvg(town) +
    tavernSvg(town, glowOn([0, 1].map(clock))) +
    `</svg>`
  )
}
