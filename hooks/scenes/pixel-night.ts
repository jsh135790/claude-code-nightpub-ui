import { DISC, DISC_PATH, box, glowOn, num, sprite, tavernSvg, townSvg } from './pixel-town'

/**
 * The pixel night: a sparse sky of stars that blink, a moon in the top right
 * corner, a low town along the bottom edge with a few windows lit, and a
 * tavern in the bottom right corner whose sign is the NightPub mark. About
 * once a minute something crosses it, a shooting star or a bat, and the sign
 * lights for a moment.
 *
 * One SVG that runs no script and needs no font or picture: everything is a
 * box on a 4 px grid, except the stars and the sign, which are finer. The
 * town is the one `pixel-town.ts` draws, the pixel day's too.
 */
export type PixelNightInput = {
  /** What the night lies on: the look's page colour. */
  ground: string
  /** The stars, the moon and the shooting stars: the look's text colour. */
  star: string
  /** The town's roofs, and the bat: a step lighter than the ground. */
  town: string
  /** The tavern: a step lighter than the town. */
  tavern: string
  /** Lit windows and the door lamp: the look's warm colour. */
  light: string
  /** The mark on the sign: the look's accent. */
  sign: string
  /** The tavern's door and the sign's board: darker than the ground. */
  dark: string
  /** Chimney smoke. */
  smoke: string
  /** Seconds to the first event and between events. */
  event?: { first: number; every: number }
}

/** The same numbers every time: the sky is drawn once and must not change between two builds. */
function sequence(seed: number): () => number {
  let state = seed

  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ── the sky ───────────────────────────────────────────────────────────────

const STARS = 64
const STILL_LEVELS = ['.14', '.2', '.28', '.36'] as const
// A star that blinks is bright, then dim for `dim` seconds of every `seconds`.
// Each kind keeps its own time, so the sky never blinks as one.
const BLINKS = [
  { clock: 'npba', seconds: 5.2, dim: 2.3, first: 1.4 },
  { clock: 'npbb', seconds: 7.6, dim: 3.1, first: 4.2 },
  { clock: 'npbc', seconds: 11.4, dim: 4.4, first: 2.6 },
  { clock: 'npbd', seconds: 9.2, dim: 3.6, first: 6.8 },
  { clock: 'npbe', seconds: 13.8, dim: 5.2, first: 9.5 },
] as const

/**
 * The stars, placed by percent so they fill a window of any size. A blinking
 * star is a step, not a fade: between two steps nothing is drawn again.
 */
function stars(): string {
  const random = sequence(0x4e50)
  const still = new Map<string, string>()
  const started = new Set<string>()
  let blinking = ''

  for (let i = 0; i < STARS; i += 1) {
    const x = num(1 + random() * 98)
    // Above the town, whatever the window's height.
    const y = num(2 + random() * 74)
    const size = random() < 0.2 ? 4 : 2
    const place = `x="${x}%" y="${y}%" width="${size}" height="${size}"`
    const pick = random()

    if (pick < 0.34) {
      const blink = BLINKS[Math.floor(random() * BLINKS.length)] ?? BLINKS[0]
      // The first star of a kind is its clock; the rest wait on it.
      const isFirst = !started.has(blink.clock)
      const id = isFirst ? ` id="${blink.clock}"` : ''
      const begin = isFirst ? `${blink.first}s;${blink.clock}.begin+${blink.seconds}s` : `${blink.clock}.begin`
      started.add(blink.clock)
      blinking += `<rect ${place} fill-opacity=".4"><set${id} attributeName="fill-opacity" to=".13" begin="${begin}" dur="${blink.dim}s"/></rect>`
    } else {
      const level = STILL_LEVELS[Math.floor(random() * STILL_LEVELS.length)] ?? STILL_LEVELS[0]
      still.set(level, `${still.get(level) ?? ''}<rect ${place}/>`)
    }
  }

  return [...still.entries()].map(([level, rects]) => `<g fill-opacity="${level}">${rects}</g>`).join('') + blinking
}

// The moon's craters, on the disc `pixel-town.ts` keeps for the moon and the sun.
const MOON_CRATERS = box(12, 16, 8, 8) + box(36, 30, 8, 4) + box(28, 8, 4, 4)

const BAT_UP = ['#.....#', '##.#.##', '.#####.']
const BAT_DOWN = ['...#...', '.#####.', '##...##']
// The bat's way, in px from the top right corner: in from past the edge,
// across the moon's face, and on. Its seconds on the way, and a wingbeat.
const BAT_FROM = { x: 40, y: 70 }
const BAT_TO = { x: -430, y: 42 }
const BAT_SECONDS = 7
const BAT_BEAT = 0.36
const BAT_BEATS = Math.ceil(BAT_SECONDS / BAT_BEAT)

// A shooting star falls this far each way, a step at a time, in this long.
const FALL = 168
const FALL_STEP = 8
const FALL_SECONDS = 0.9
const SHOTS = [
  { x: 26, y: 9, side: 1 },
  { x: 60, y: 15, side: -1 },
] as const

/** The steps of a fall as `animateTransform` values: whole pixels, one after another. */
function fallSteps(side: number): string {
  const steps: string[] = []

  for (let d = 0; d <= FALL; d += FALL_STEP) {
    steps.push(`${side * d} ${d}`)
  }

  return steps.join(';')
}

// ── the scene ─────────────────────────────────────────────────────────────

/** The whole scene for one palette. The same input gives the same text. */
export function buildPixelNight(input: PixelNightInput): string {
  const { first, every } = input.event ?? { first: 8, every: 60 }
  // Four events a round: a shooting star, the bat, the other shooting star, the bat.
  const cycle = 4 * every
  // A clock's id has no hyphen: in a begin value a hyphen starts a negative offset.
  const clock = (k: number) => `npe${k}`
  const starts = (k: number) => `${num(first + k * every, 2)}s;${clock(k)}.begin+${cycle}s`

  // In a narrow box the moon and the tavern would stand behind the words.
  const style = '@media (max-width:760px){.np-far{display:none}}'

  const shots = SHOTS.map((shot, i) => {
    const k = i * 2
    const tail = [0, 1, 2, 3, 4]
      .map(n => `<rect x="${-shot.side * n * 4}" y="${-n * 4}" width="4" height="4" opacity="${num(0.8 * 0.55 ** n, 2)}"/>`)
      .join('')

    return (
      `<svg x="${shot.x}%" y="${shot.y}%" width="1" height="1" overflow="visible">` +
      `<g fill="${input.star}" opacity="0">` +
      `<animate id="${clock(k)}" attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.7;1" dur="${FALL_SECONDS}s" begin="${starts(k)}"/>` +
      `<animateTransform attributeName="transform" type="translate" calcMode="discrete" values="${fallSteps(shot.side)}" dur="${FALL_SECONDS}s" begin="${clock(k)}.begin"/>` +
      tail +
      `</g></svg>`
    )
  }).join('')

  const flap = (frame: readonly string[], values: string, isShown: boolean) =>
    `<path d="${sprite(frame, 0, 0, 4)}" visibility="${isShown ? 'visible' : 'hidden'}">` +
    `<animate attributeName="visibility" values="${values}" calcMode="discrete" dur="${BAT_BEAT}s" repeatCount="${BAT_BEATS}" begin="${clock(1)}.begin;${clock(3)}.begin"/>` +
    `</path>`
  const moonLeft = -(DISC.right + DISC.width)
  const moon =
    `<svg class="np-far" x="100%" y="0" width="1" height="1" overflow="visible">` +
    `<g transform="translate(${moonLeft} ${DISC.top})">` +
    // The ground first, so no star shows through the moon.
    `<path fill="${input.ground}" d="${DISC_PATH}"/>` +
    `<path fill="${input.star}" fill-opacity=".32" d="${DISC_PATH}"/>` +
    `<path fill="${input.ground}" fill-opacity=".35" d="${MOON_CRATERS}"/>` +
    `</g>` +
    `<g fill="${input.town}" visibility="hidden" transform="translate(${BAT_FROM.x} ${BAT_FROM.y})">` +
    `<set id="${clock(1)}" attributeName="visibility" to="visible" begin="${starts(1)}" dur="${BAT_SECONDS}s"/>` +
    `<set id="${clock(3)}" attributeName="visibility" to="visible" begin="${starts(3)}" dur="${BAT_SECONDS}s"/>` +
    `<animateTransform attributeName="transform" type="translate" values="${BAT_FROM.x} ${BAT_FROM.y};${BAT_TO.x} ${BAT_TO.y}" dur="${BAT_SECONDS}s" begin="${clock(1)}.begin;${clock(3)}.begin"/>` +
    flap(BAT_UP, 'visible;hidden', true) +
    flap(BAT_DOWN, 'hidden;visible', false) +
    `</g>` +
    `</svg>`

  const town = {
    town: input.town,
    tavern: input.tavern,
    dark: input.dark,
    sign: input.sign,
    smoke: input.smoke,
    windows: { lit: input.light },
  }

  return (
    // Every edge is a pixel's: none of them is smoothed.
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" color="${input.star}" shape-rendering="crispEdges">` +
    `<style>${style}</style>` +
    `<rect width="100%" height="100%" fill="${input.ground}"/>` +
    `<g fill="${input.star}">${stars()}</g>` +
    shots +
    moon +
    townSvg(town) +
    tavernSvg(town, glowOn([0, 1, 2, 3].map(clock))) +
    `</svg>`
  )
}
