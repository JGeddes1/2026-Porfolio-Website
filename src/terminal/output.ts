import type { FsRoot } from '../types'

/**
 * Terminal output is segments, not strings. A segment can carry a colour and,
 * crucially, a `run` command — every path and filename the shell prints is
 * clickable, so a visitor who will not type can still get everywhere
 * (DESIGN.md §6.3).
 */
export interface Segment {
  text: string
  cls?: string
  run?: string
}

export type Line = Segment[]

export const seg = (text: string, cls?: string): Segment => ({ text, cls })
export const link = (text: string, run: string, cls?: string): Segment => ({ text, run, cls })
export const line = (...segments: (Segment | string)[]): Line =>
  segments.map(s => (typeof s === 'string' ? seg(s) : s))

export const text = (l: Line): string => l.map(s => s.text).join('')
export const toText = (lines: Line[]): string => lines.map(text).join('\n')
export const fromText = (value: string): Line[] =>
  value.split('\n').map(l => [seg(l)])

export interface Output {
  lines: Line[]
  /** Non-zero marks failure, as a shell would. */
  code?: number
}

export const ok = (lines: Line[] = []): Output => ({ lines })
export const fail = (message: string): Output => ({ lines: [[seg(message, 'text-error')]], code: 1 })

export interface CommandContext {
  fs: FsRoot
  cwd: string
  prevCwd: string
  history: string[]
  /** Plain text piped in from the previous command, if any. */
  stdin?: string
  /** True when this stage feeds another command rather than the screen.
      Real `ls` changes layout when stdout is not a tty; so does ours. */
  piped?: boolean
  setCwd: (path: string) => void
  clear: () => void
  exitToGui: () => void
  startTour: () => void
  run: (input: string) => void
  /** Toggle the scanline/vignette layer. Returns the resulting state. */
  toggleCrt: (on?: boolean) => boolean
  /** Replay the matrix cascade as a temporary overlay. */
  playMatrix: () => void
  /** Open a file in the nano-style read-only viewer. */
  openEditor: (name: string, content: string) => void
}

export interface Command {
  name: string
  summary: string
  usage?: string
  /** Hidden from `help` — easter eggs and aliases. */
  hidden?: boolean
  run: (args: string[], ctx: CommandContext) => Output
}
