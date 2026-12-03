import type { ThemeColors } from 'claude-code'

import type { Mode } from '../types'
import { makeColors } from './make-colors.js'

export type PaletteId = 'ink' | 'tavern' | 'midnight'

/** One half of a palette: its id by night, `<id>-light` by day, as NightPub names them. */
export type PaletteKey = PaletteId | `${PaletteId}-light`

/**
 * One half of a NightPub theme, dark or light: its tokens as NightPub ships
 * them (`web/src/theme/built-in-themes.ts`, `web/src/styles/tokens.css`).
 */
export type Palette = {
  id: PaletteKey
  mode: Mode
  label: string
  canvas: string
  surface: string
  raised: string
  overlay: string
  sunken: string
  borderSubtle: string
  borderStrong: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  textOnAccent: string
  accent: string
  accentHover: string
  accentSoft: string
  danger: string
  warning: string
  success: string
  info: string
  bubbleUserBg: string
  bubbleUserBorder: string
  /**
   * What Desktop draws in place of two tokens. By night its contrast check
   * wants muted text brighter than NightPub's on every fill, so the menu layer
   * folds into `raised` and muted text moves a third of the way toward
   * secondary. By day NightPub's own muted text passes, and the menu layer is
   * the overlay, the whitest, as Desktop's light surfaces climb toward white.
   * The terminal themes keep NightPub's values.
   */
  desktop: { surface3: string; textMuted: string }
}

export const PALETTES: Record<PaletteId, Palette> = {
  ink: {
    id: 'ink',
    mode: 'night',
    label: 'Ink & Paper',
    canvas: '#121212',
    surface: '#181818',
    raised: '#202020',
    overlay: '#272727',
    sunken: '#0b0b0b',
    borderSubtle: '#272727',
    borderStrong: '#3a3a3a',
    textPrimary: '#e9e7e3',
    textSecondary: '#a9a7a2',
    textMuted: '#797773',
    textOnAccent: '#111a2b',
    accent: '#a3b6dc',
    accentHover: '#bccbe7',
    accentSoft: '#222a38',
    danger: '#e26a61',
    warning: '#d8a35c',
    success: '#80b98b',
    info: '#7dbcb4',
    bubbleUserBg: '#1e1f21',
    bubbleUserBorder: '#2c2e31',
    desktop: { surface3: '#202020', textMuted: '#8c8a86' },
  },
  tavern: {
    id: 'tavern',
    mode: 'night',
    label: 'Tavern Glow',
    canvas: '#13110e',
    surface: '#1a1713',
    raised: '#221e19',
    overlay: '#2a251f',
    sunken: '#0d0b09',
    borderSubtle: '#2c2620',
    borderStrong: '#40382e',
    textPrimary: '#ede5d8',
    textSecondary: '#b3a794',
    textMuted: '#827663',
    textOnAccent: '#201507',
    accent: '#d9a55a',
    accentHover: '#e7ba78',
    accentSoft: '#3a2d1b',
    danger: '#e2675a',
    warning: '#e88a4c',
    success: '#97bf74',
    info: '#82a9cb',
    bubbleUserBg: '#2a231b',
    bubbleUserBorder: '#3b3126',
    desktop: { surface3: '#221e19', textMuted: '#918572' },
  },
  midnight: {
    id: 'midnight',
    mode: 'night',
    label: 'Midnight Indigo',
    canvas: '#0f1020',
    surface: '#15172b',
    raised: '#1c1e37',
    overlay: '#232643',
    sunken: '#0a0b17',
    borderSubtle: '#252845',
    borderStrong: '#373b60',
    textPrimary: '#e8e7f3',
    textSecondary: '#a8a7c4',
    textMuted: '#777694',
    textOnAccent: '#2b1508',
    accent: '#eaa97c',
    accentHover: '#f2bd97',
    accentSoft: '#382937',
    danger: '#ee6f80',
    warning: '#e6c66c',
    success: '#76c79f',
    info: '#8ea6f2',
    bubbleUserBg: '#202342',
    bubbleUserBorder: '#2e3259',
    desktop: { surface3: '#1c1e37', textMuted: '#8685a2' },
  },
}

/**
 * The light halves, NightPub's own (`INK_LIGHT_PALETTE`, `TAVERN_LIGHT_PALETTE`,
 * `MIDNIGHT_LIGHT_PALETTE`), under the names its English catalogue gives them.
 */
export const DAY_PALETTES: Record<PaletteId, Palette> = {
  ink: {
    id: 'ink-light',
    mode: 'day',
    label: 'Ink & Paper · Paper',
    canvas: '#fafaf8',
    surface: '#f3f3f0',
    raised: '#e9e9e5',
    overlay: '#ffffff',
    sunken: '#efefeb',
    borderSubtle: '#e0e0da',
    borderStrong: '#c2c2ba',
    textPrimary: '#1a1a1a',
    textSecondary: '#51514c',
    textMuted: '#7c7c75',
    textOnAccent: '#ffffff',
    accent: '#2f4f7f',
    accentHover: '#223b61',
    accentSoft: '#e2e8f1',
    danger: '#b2352e',
    warning: '#9e5f12',
    success: '#3a7748',
    info: '#2a7570',
    bubbleUserBg: '#efefeb',
    bubbleUserBorder: '#deded7',
    desktop: { surface3: '#ffffff', textMuted: '#7c7c75' },
  },
  tavern: {
    id: 'tavern-light',
    mode: 'day',
    label: 'Tavern Glow · Day',
    canvas: '#f2efea',
    surface: '#eae6df',
    raised: '#dfdad1',
    overlay: '#f8f6f2',
    sunken: '#e6e1d8',
    borderSubtle: '#d5cfc5',
    borderStrong: '#b2a99b',
    textPrimary: '#29221a',
    textSecondary: '#5b5045',
    textMuted: '#7a6e60',
    textOnAccent: '#fbf7ef',
    accent: '#8d5c12',
    accentHover: '#70480c',
    accentSoft: '#ece0c9',
    danger: '#ad3a2c',
    warning: '#a85a15',
    success: '#4a7a2b',
    info: '#3d6386',
    bubbleUserBg: '#e8e2d8',
    bubbleUserBorder: '#d8d0c3',
    desktop: { surface3: '#f8f6f2', textMuted: '#7a6e60' },
  },
  midnight: {
    id: 'midnight-light',
    mode: 'day',
    label: 'Midnight Indigo · Day',
    canvas: '#f5f5fb',
    surface: '#eeeef8',
    raised: '#e3e3f1',
    overlay: '#fcfcff',
    sunken: '#e9e9f4',
    borderSubtle: '#dadaeb',
    borderStrong: '#b5b5d1',
    textPrimary: '#1b1b34',
    textSecondary: '#4b4b6d',
    textMuted: '#73739a',
    textOnAccent: '#fffaf6',
    accent: '#a4532b',
    accentHover: '#86411f',
    accentSoft: '#f4e4da',
    danger: '#b42a4c',
    warning: '#94660c',
    success: '#2f7a55',
    info: '#4152b8',
    bubbleUserBg: '#e6e6f5',
    bubbleUserBorder: '#d3d3eb',
    desktop: { surface3: '#fcfcff', textMuted: '#73739a' },
  },
}

export const PALETTE_IDS: readonly PaletteId[] = ['ink', 'tavern', 'midnight']

/** What the settings page steps through, night first. */
export const MODES: readonly Mode[] = ['night', 'day']

/** A palette's half for a mode. */
export const paletteOf = (id: PaletteId, mode: Mode): Palette => (mode === 'day' ? DAY_PALETTES : PALETTES)[id]

const made = new Map<PaletteKey, { theme: ThemeColors; problems: string[] }>()

/**
 * The palette as Desktop's colours, and what its check still says about them.
 * One half alone, so Desktop wears that mode whatever its own setting says.
 */
export function desktopColors(palette: Palette): { theme: ThemeColors; problems: string[] } {
  const known = made.get(palette.id)

  if (known !== undefined) {
    return known
  }

  const roles = {
    accent: palette.accent,
    danger: palette.danger,
    success: palette.success,
    warning: palette.warning,
    pro: palette.info,
  }
  const text = {
    'text-primary': palette.textPrimary,
    'text-secondary': palette.textSecondary,
    'text-muted': palette.desktop.textMuted,
  }
  const label = `NightPub · ${palette.label}`
  // Desktop's surfaces run from the page up: darker to lighter by night, and
  // by day from the page to white. NightPub's light cards sit darker than its
  // page, so by day every layer above the page is the overlay.
  const colors =
    palette.mode === 'day'
      ? makeColors({
          label,
          only: 'light',
          roles,
          light: {
            gray: {
              anchors: {
                'surface-0': palette.canvas,
                'surface-1': palette.overlay,
                'surface-2': palette.overlay,
                'surface-3': palette.desktop.surface3,
                ...text,
              },
            },
          },
        })
      : makeColors({
          label,
          only: 'dark',
          roles,
          dark: {
            gray: {
              anchors: {
                'surface-0': palette.canvas,
                'surface-1': palette.surface,
                'surface-2': palette.raised,
                'surface-3': palette.desktop.surface3,
                ...text,
              },
            },
          },
        })
  made.set(palette.id, colors)

  return colors
}
