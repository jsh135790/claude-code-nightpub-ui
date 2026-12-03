import { expect, test } from 'claude-code/testing'

import { DEFAULT_LOOK, PALETTE_CHOICES, SCENE_CHOICES, isSameLook, sceneIn, toLook } from '../hooks/look'
import { DAY_PALETTES, MODES, PALETTES, PALETTE_IDS, desktopColors, paletteOf } from '../hooks/palettes'

test('Desktop paints every half of every palette', async () => {
  for (const mode of MODES) {
    for (const id of PALETTE_IDS) {
      const { problems } = desktopColors(paletteOf(id, mode))
      const unpainted = problems.filter(line => line.startsWith("Desktop won't paint"))

      expect(unpainted).toEqual([])
    }
  }
})

test('Desktop gets muted text brighter than NightPub ships it, by night', async () => {
  for (const id of PALETTE_IDS) {
    const palette = PALETTES[id]

    expect(palette.desktop.textMuted).not.toBe(palette.textMuted)
  }
})

test("by day a palette is NightPub's own light half, and Desktop wears it light alone", async () => {
  for (const id of PALETTE_IDS) {
    const day = paletteOf(id, 'day')

    expect(day).toBe(DAY_PALETTES[id])
    expect(day.id).toBe(`${id}-light`)
    expect(day.mode).toBe('day')
    expect(paletteOf(id, 'night')).toBe(PALETTES[id])
    // NightPub's own muted text passes by day
    expect(day.desktop.textMuted).toBe(day.textMuted)

    const { inputs, label } = desktopColors(day).theme

    expect(inputs.light).toBeDefined()
    expect(inputs.dark).toBeUndefined()
    expect(label).toBe(`NightPub · ${day.label}`)
  }
  expect(DAY_PALETTES.ink.label).toBe('Ink & Paper · Paper')
  expect(DAY_PALETTES.tavern.label).toBe('Tavern Glow · Day')
  expect(DAY_PALETTES.midnight.label).toBe('Midnight Indigo · Day')
  expect(desktopColors(PALETTES.ink).theme.inputs.light).toBeUndefined()
})

test('a new install wears ink and paper over the glyph sea, by night', async () => {
  expect(DEFAULT_LOOK).toEqual({ palette: 'ink', scene: 'glyph-sea', mode: 'night' })
  expect(toLook(undefined)).toEqual(DEFAULT_LOOK)
})

test('a stored look is read field by field, and a stray value is the default', async () => {
  for (const palette of PALETTE_CHOICES) {
    for (const scene of SCENE_CHOICES) {
      for (const mode of MODES) {
        expect(toLook({ palette, scene, mode })).toEqual({ palette, scene, mode })
      }
    }
  }
  // what an earlier version or another hand may have left there
  expect(toLook('ink')).toEqual(DEFAULT_LOOK)
  expect(toLook({ palette: 'win98', scene: 'none' })).toEqual({ palette: 'ink', scene: 'none', mode: 'night' })
  expect(toLook({ palette: 'off', scene: 'lagoon' })).toEqual({ palette: 'off', scene: 'glyph-sea', mode: 'night' })
  // a look stored before there were modes is a night one
  expect(toLook({ palette: 'tavern', scene: 'pixel-night' })).toEqual({ palette: 'tavern', scene: 'pixel-night', mode: 'night' })
  expect(toLook({ palette: 'tavern', scene: 'none', mode: 'dusk' }).mode).toBe('night')
  expect(isSameLook(toLook({ palette: 'off' }), { palette: 'off', scene: 'glyph-sea', mode: 'night' })).toBe(true)
  expect(isSameLook(toLook({ palette: 'off', mode: 'day' }), { palette: 'off', scene: 'glyph-sea', mode: 'night' })).toBe(false)
})

test('a look draws a scene only while its palette is on', async () => {
  expect(sceneIn({ palette: 'tavern', scene: 'pixel-night', mode: 'night' })).toBe('pixel-night')
  expect(sceneIn({ palette: 'tavern', scene: 'pixel-night', mode: 'day' })).toBe('pixel-night')
  expect(sceneIn({ palette: 'tavern', scene: 'none', mode: 'night' })).toBeUndefined()
  // the scene is kept for when the palette comes back
  expect(sceneIn({ palette: 'off', scene: 'pixel-night', mode: 'night' })).toBeUndefined()
})
