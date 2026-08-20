import type { Command } from '../output'
import { fail, line, link, ok, seg } from '../output'
import content from '../../content/content.json'

const { profile } = content

function years(since: string): string {
  const start = new Date(since)
  if (Number.isNaN(start.getTime())) return 'a while'
  const ms = Date.now() - start.getTime()
  const y = ms / (1000 * 60 * 60 * 24 * 365.25)
  return y < 1 ? `${Math.round(y * 12)} months` : `${y.toFixed(1)} years`
}

export const whoami: Command = {
  name: 'whoami',
  summary: 'print who you are talking to',
  run: () => ok([
    line(seg(profile.name, 'text-accent glow')),
    line(seg(profile.role, 'text-fg-dim')),
    line(''),
    line(profile.tagline),
    line(''),
    line(seg('more: ', 'text-fg-dim'), link('cat ~/about.txt', 'cat ~/about.txt', 'text-accent-2')),
  ]),
}

export const contact: Command = {
  name: 'contact',
  summary: 'how to reach me',
  run: () => {
    const entries = Object.entries(profile.contact).filter(([, v]) => v && v !== 'TODO')
    if (entries.length === 0) return fail('contact: /etc/contact.conf is empty')

    const width = Math.max(...entries.map(([k]) => k.length))
    return ok([
      line(seg('# /etc/contact.conf', 'text-fg-faint')),
      ...entries.map(([key, value]) => line(
        seg(key.padEnd(width) + ' = ', 'text-fg-dim'),
        { text: String(value), run: `__open ${key === 'email' ? 'mailto:' + value : value}`, cls: 'text-accent-2 underline' },
      )),
    ])
  },
}

export const neofetch: Command = {
  name: 'neofetch',
  summary: 'system summary',
  run: () => {
    const rows: [string, string][] = [
      ['OS', profile.system.os],
      ['Kernel', profile.system.kernel],
      ['Uptime', years(profile.system.uptimeSince) + ' in infrastructure'],
      ['Shell', profile.system.shell],
      ['Role', profile.role],
      ['Skills', content.skills.slice(0, 5).map(s => s.name).join(' · ')],
      ['Status', profile.availability.note],
    ]
    const width = Math.max(...rows.map(([k]) => k.length))

    // Fixed-width rows: every art line is padded to the same visual width or
    // the label column ragged-edges against the longest line.
    const art = [
      '  ┌────────┐ ',
      '  │ ▪▪▪▪▪▪ │ ',
      '  ├────────┤ ',
      '  │ ▪▪▪▪▪▪ │ ',
      '  ├────────┤ ',
      '  │ ▪▪▪▪▪▪ │ ',
      '  └────────┘ ',
    ]
    const artWidth = Math.max(...art.map(a => a.length))

    return ok(rows.map(([key, value], i) => line(
      seg((art[i] ?? '').padEnd(artWidth), 'text-accent'),
      seg(key.padEnd(width) + ' : ', 'text-accent-2'),
      seg(value),
    )))
  },
}

export const history: Command = {
  name: 'history',
  summary: 'show command history',
  run: (_args, ctx) => ok(
    ctx.history.map((entry, i) => line(
      seg(String(i + 1).padStart(4) + '  ', 'text-fg-faint'),
      link(entry, entry),
    )),
  ),
}

export const clear: Command = {
  name: 'clear',
  summary: 'clear the screen',
  run: (_args, ctx) => { ctx.clear(); return ok() },
}

export const startx: Command = {
  name: 'startx',
  summary: 'leave the terminal, use the normal site',
  run: (_args, ctx) => {
    ctx.exitToGui()
    return ok([line(seg('starting X server…', 'text-fg-dim'))])
  },
}

export const exit: Command = { ...startx, name: 'exit', summary: 'same as startx', hidden: true }

export const tour: Command = {
  name: 'tour',
  summary: 'guided walkthrough — no typing needed',
  run: (_args, ctx) => { ctx.startTour(); return ok() },
}
