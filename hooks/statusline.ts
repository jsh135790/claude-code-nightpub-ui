import type { EngineInterface } from 'claude-code'

import type { Mode } from '../types'
import type { PaletteChoice } from './look'
import { paletteOf } from './palettes'
import type { Palette } from './palettes'

// The status line is a shell script the terminal runs on its own. Where the
// settings name no `statusLine`, the plugin's `settings.read` hook names this
// one (statuslineCommand); a `statusLine` of the person's own is left alone.
//
// The script cannot read the store. So what it needs is left where two `read`s find it, in
// `<config>/nightpub-ui/palette`, a line each:
//
//   nightpub-ui/1 <palette id> <nine R;G;B colours> end      (or: nightpub-ui/1 off end)
//   nightpub-ui/1 show <the capsules to draw> end            (only where some are hidden)
//
// The palette id names the half the terminal's mode wears: `ink` by night,
// `ink-light` by day. With the palette off, a terminal on day says
// `nightpub-ui/1 latte end`, and the script takes Catppuccin Latte for its
// own Mocha; a script from before 0.6.0 reads that line as any other.
//
// The script takes the colours, and the capsules, only from a line that reads
// exactly so: any other line, or none, and it draws every capsule in its own
// colours.
const MAGIC = 'nightpub-ui/1'
const FILE = 'nightpub-ui/palette'

/** The status line's capsules by the names the script knows them by, in the order it draws them. */
export const CAPSULES = ['model', 'dir', 'git', 'ctx', 'cost', 'vim'] as const
export type Capsule = (typeof CAPSULES)[number]

/**
 * The nine colours, in the order the script reads them: the text on a
 * capsule, the quiet text beside it, the accent, the plain capsule, the text
 * on a plain capsule, success, warning, danger, info.
 */
const inks = (p: Palette): string[] => [
  p.canvas,
  p.borderStrong,
  p.accent,
  p.borderStrong,
  p.textPrimary,
  p.success,
  p.warning,
  p.danger,
  p.info,
]

/** `#rrggbb` as the `R;G;B` an SGR colour takes. */
const triplet = (hex: string): string => [1, 3, 5].map(at => Number.parseInt(hex.slice(at, at + 2), 16)).join(';')

/** The file's first line: the palette, the half of it the terminal's mode wears. */
export const paletteLine = (choice: PaletteChoice, mode: Mode): string => {
  if (choice === 'off') return `${MAGIC} ${mode === 'day' ? 'latte' : 'off'} end\n`
  const palette = paletteOf(choice, mode)
  return `${MAGIC} ${palette.id} ${inks(palette).map(triplet).join(' ')} end\n`
}

/**
 * The file's whole content: the palette, then the capsules to draw. With
 * every capsule shown there is no second line, which is what 0.5.0 wrote.
 */
export const statuslineText = (choice: PaletteChoice, mode: Mode, shown: readonly Capsule[]): string =>
  paletteLine(choice, mode) + (shown.length === CAPSULES.length ? '' : `${[MAGIC, 'show', ...shown, 'end'].join(' ')}\n`)

// The script itself, in the plugin's own folder.
const SCRIPT = 'extras/statusline/statusline-command.sh'
// A path that reads the same between double quotes as it is written.
const PLAIN_PATH = /^[A-Za-z0-9_@%+=:,./ -]+$/

/**
 * The command a terminal runs to draw the status line: bash, on the script
 * the plugin ships under `root`, its own directory. The path is spelled with
 * forward slashes, which bash reads on Windows too, and quoted whole, so a
 * directory with a space in its name, or any other character, is one word.
 */
export const statuslineCommand = (root: string): string => {
  const folder = root.split('\\').join('/').replace(/\/+$/, '')
  const path = `${folder}/${SCRIPT}`
  return PLAIN_PATH.test(path) ? `bash "${path}"` : `bash '${path.split("'").join("'\\''")}'`
}

/** Where the file is: under the configuration directory, the one the status line script looks in. */
async function paletteFile($: EngineInterface): Promise<string | undefined> {
  // each name a literal: the engine lists the variables a module reads
  const config = await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)
  if (config !== undefined && config !== '') return `${config}/${FILE}`
  const profile = await $.env.get('USERPROFILE').catch(() => undefined)
  const home = profile !== undefined && profile !== '' ? profile : await $.env.get('HOME').catch(() => undefined)
  return home === undefined || home === '' ? undefined : `${home}/.claude/${FILE}`
}

/**
 * Leaves the status line script what it draws with. Writes only what differs
 * from the file, and leaves no file where none was and there is nothing to
 * say: the palette off by night, every capsule shown.
 */
export async function tellStatusline(
  $: EngineInterface,
  choice: PaletteChoice,
  mode: Mode,
  shown: readonly Capsule[],
): Promise<void> {
  try {
    const path = await paletteFile($)
    if (path === undefined) return
    const text = statuslineText(choice, mode, shown)
    const current = await $.fs.read(path).catch(() => undefined)
    const isUnsaid = current === undefined && choice === 'off' && mode === 'night' && shown.length === CAPSULES.length
    if (current === text || isUnsaid) return
    await $.fs.write(path, text)
  } catch {
    // the status line keeps its own colours and capsules
  }
}
