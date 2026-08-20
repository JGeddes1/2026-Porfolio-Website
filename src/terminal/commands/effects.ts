import type { Command } from '../output'
import { line, ok, seg } from '../output'

export const crt: Command = {
  name: 'crt',
  summary: 'toggle scanlines and vignette',
  usage: 'crt [on|off]',
  run(args, ctx) {
    const arg = args[0]
    const requested = arg === 'on' ? true : arg === 'off' ? false : undefined
    const state = ctx.toggleCrt(requested)
    return ok([line(seg(`CRT ${state ? 'on' : 'off'}`, 'text-fg-dim'))])
  },
}

export const matrix: Command = {
  name: 'matrix',
  summary: 'replay the rain',
  run(_args, ctx) {
    ctx.playMatrix()
    return ok([line(seg('Wake up, Neo…', 'text-accent'))])
  },
}
