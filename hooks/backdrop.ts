import type { Mode, SceneId } from './look'
import type { Palette } from './palettes'
import { buildGlyphSea } from './scenes/glyph-sea'
import { buildPixelDay } from './scenes/pixel-day'
import { buildPixelNight } from './scenes/pixel-night'

/** What the Backdrop hook hands the surface: the scene's SVG and its words for a screen reader. */
export type Scene = { source: string; alt: string }

type SceneKind = {
  /** What the settings page calls it, by night and by day. */
  label: Record<Mode, string>
  /** Faint to heavy: the glyphs the terminal's spinner wave climbs and falls through. */
  ramp: string
  alt: Record<Mode, string>
  /**
   * The scene's SVG in a palette, drawn for the palette's own half: by day a
   * light ground. `isQuick` brings its events round every few seconds, to
   * watch one in the preview.
   */
  build: (palette: Palette, isQuick?: boolean) => string
}

// Dark glyphs on a light page read heavier than light ones on a dark page:
// by day the sea and its ripples are inked this much as strongly.
const DAY_SEA_STRENGTH = 0.7

/** `from` moved `amount` of the way to `to`, as #rrggbb. */
function mix(from: string, to: string, amount: number): string {
  const channel = (at: number) => {
    const a = parseInt(from.slice(at, at + 2), 16)
    const b = parseInt(to.slice(at, at + 2), 16)

    return Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, '0')
  }

  return `#${channel(1)}${channel(3)}${channel(5)}`
}

// A new scene is a builder in `scenes/`, a row here and its id in `look.ts`.
export const SCENES: Record<SceneId, SceneKind> = {
  'glyph-sea': {
    label: { night: 'glyph sea', day: 'glyph sea' },
    ramp: '·:-=+*#%@',
    alt: {
      night:
        'The glyph sea: faint glyphs drifting slowly on a dark ground. Now and then a ripple crosses them and lights the NightPub mark in the corner.',
      day: 'The glyph sea: faint inked glyphs drifting slowly on a light ground. Now and then a ripple crosses them and lights the NightPub mark in the corner.',
    },
    build: (palette, isQuick = false) =>
      buildGlyphSea({
        ink: palette.textPrimary,
        accent: palette.accent,
        ground: palette.canvas,
        ...(isQuick ? { ripple: { first: 1, every: 7 } } : {}),
        ...(palette.mode === 'day' ? { strength: DAY_SEA_STRENGTH } : {}),
      }),
  },
  'pixel-night': {
    label: { night: 'pixel night', day: 'pixel day' },
    ramp: '░▒▓█',
    alt: {
      night:
        'A pixel night: a few stars, a moon, and a town along the bottom edge with its windows lit. Now and then a shooting star falls or a bat crosses the moon, and the tavern sign lights up.',
      day: 'A pixel day: a pale sky with a sun and a few clouds, and a town along the bottom edge. Now and then a flock of birds crosses or a cloud drifts over the sun, and the tavern sign lights up.',
    },
    build: (palette, isQuick = false) =>
      palette.mode === 'day'
        ? buildPixelDay({
            ground: palette.canvas,
            sky: mix(palette.canvas, palette.info, 0.1),
            sun: palette.warning,
            cloud: palette.overlay,
            cloudShade: palette.borderSubtle,
            bird: palette.textSecondary,
            town: palette.raised,
            tavern: palette.borderSubtle,
            dark: palette.borderStrong,
            glass: palette.overlay,
            sign: palette.accent,
            smoke: palette.textMuted,
            ...(isQuick ? { event: { first: 1, every: 9 } } : {}),
          })
        : buildPixelNight({
            ground: palette.canvas,
            star: palette.textPrimary,
            town: palette.raised,
            tavern: palette.overlay,
            light: palette.warning,
            sign: palette.accent,
            dark: palette.sunken,
            smoke: palette.textSecondary,
            ...(isQuick ? { event: { first: 1, every: 9 } } : {}),
          }),
  },
}

const drawn = new Map<string, Scene>()

/**
 * A scene in a palette's half. Built once for each pair: the surface keeps
 * its frame only while the text it is handed stays the same to the letter.
 */
export function sceneOf(id: SceneId, palette: Palette): Scene {
  const key = `${id}/${palette.id}`
  let scene = drawn.get(key)

  if (scene === undefined) {
    scene = { source: SCENES[id].build(palette), alt: SCENES[id].alt[palette.mode] }
    drawn.set(key, scene)
  }

  return scene
}
