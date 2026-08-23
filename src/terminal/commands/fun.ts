import type { Command } from '../output'
import { fail, line, ok, seg } from '../output'
import { getNode, resolvePath } from '../fs'

/** Easter eggs — DESIGN.md §5, Tier 3. Hidden from `help`; discoverable by instinct. */

export const sudo: Command = {
  name: 'sudo',
  summary: 'elevate, allegedly',
  hidden: true,
  run: () => ok([
    line(seg('visitor is not in the sudoers file. This incident has been reported.', 'text-error')),
  ]),
}

export const rm: Command = {
  name: 'rm',
  summary: 'remove files',
  hidden: true,
  run: (args) => {
    const joined = args.join(' ')
    if (/-[rRf]*[rRf]/.test(joined) && /\s\/$|^\/$|\s\/\s|--no-preserve-root/.test(' ' + joined + ' ')) {
      return ok([
        line(seg('rm: it is dangerous to operate recursively on \'/\'', 'text-error')),
        line(seg('rm: use --no-preserve-root to override this failsafe', 'text-error')),
        line(''),
        line(seg('Nice try. There are backups, and unlike most places, they have been restored from.', 'text-fg-dim')),
        line(seg('See ', 'text-fg-dim'),
             { text: '/srv/projects/database-backup-automation/README.md', run: 'cat /srv/projects/database-backup-automation/README.md', cls: 'text-accent-2 underline' }),
      ])
    }
    return ok([line(seg('rm: read-only file system', 'text-error'))])
  },
}

export const vim: Command = {
  name: 'vim',
  summary: 'open the editor',
  hidden: true,
  run: () => ok([
    line(seg('~', 'text-accent-2')),
    line(seg('~                    VIM - Vi IMproved', 'text-accent-2')),
    line(seg('~', 'text-accent-2')),
    line(seg('~              type  :q!  to exit                 ', 'text-accent-2')),
    line(seg('~              (this is the joke, but it works)   ', 'text-fg-faint')),
    line(seg('~', 'text-accent-2')),
  ]),
}

export const quit: Command = {
  name: ':q!',
  summary: 'escape vim',
  hidden: true,
  run: () => ok([line(seg('You escaped. Genuinely well done.', 'text-ok'))]),
}

export const quitPlain: Command = { ...quit, name: ':q' }
export const writeQuit: Command = { ...quit, name: ':wq' }

export const nano: Command = {
  name: 'nano',
  summary: 'open a file in a working editor',
  usage: 'nano [file]',
  run(args, ctx) {
    const target = args[0]

    if (!target) {
      ctx.openEditor('New Buffer', '')
      return ok()
    }

    const path = resolvePath(ctx.cwd, target, ctx.fs.home)
    const node = getNode(ctx.fs.root, path)

    if (node?.type === 'dir') return fail(`nano: ${target}: Is a directory`)

    // Real nano opens a new buffer for a path that does not exist yet.
    ctx.openEditor(path, node?.content ?? '')
    return ok()
  },
}

export const sl: Command = {
  name: 'sl',
  summary: 'you meant ls',
  hidden: true,
  run: () => ok([
    line(seg('      ====        ________                ___________', 'text-accent')),
    line(seg('  _D _|  |_______/        \\__I_I_____===__|_________|', 'text-accent')),
    line(seg('   |(_)---  |   H\\________/ |   |        =|___ ___|  ', 'text-accent')),
    line(seg('   /     |  |   H  |  |     |   |         ||_| |_||  ', 'text-accent')),
    line(seg('  |      |  |   H  |__--------------------| [___] |  ', 'text-accent')),
    line(seg('  | ________|___H__/__|_____/[][]~\\_______|       |  ', 'text-accent')),
    line(seg('  |/ |   |-----------I_____I [][] []  D   |=======|__', 'text-accent')),
    line(''),
    line(seg('You typed sl. You meant ls. Everyone does.', 'text-fg-dim')),
  ]),
}

const FORTUNES = [
  'A backup nobody has restored from is not a backup. It is a hope.',
  'The bottleneck is never where you assume. Measure before you buy hardware.',
  'Every manual process is an outage waiting for someone to be on holiday.',
  'It is always DNS. Except when it is disk I/O, which is the other half of the time.',
  'Documentation is what turns a tool into something the next person can use.',
  'If the alert has never fired, you do not know that it works.',
  'Preservation and infrastructure ask the same question: will this still be readable later?',
  'The server is not slow. Something on it is, and it has a name.',
]

export const fortune: Command = {
  name: 'fortune',
  summary: 'unsolicited advice',
  hidden: true,
  run: () => ok([line(seg(FORTUNES[Math.floor(Math.random() * FORTUNES.length)]!, 'text-accent'))]),
}

export const cowsay: Command = {
  name: 'cowsay',
  summary: 'let the cow speak',
  hidden: true,
  run: (args) => {
    const text = args.length > 0
      ? args.join(' ')
      : FORTUNES[Math.floor(Math.random() * FORTUNES.length)]!
    const wrapped = wrap(text, 40)
    const width = Math.max(...wrapped.map(l => l.length))

    const border = (left: string, right: string, lineText: string) =>
      line(seg(` ${left} ${lineText.padEnd(width)} ${right}`, 'text-fg'))

    const body = wrapped.length === 1
      ? [border('<', '>', wrapped[0]!)]
      : wrapped.map((l, i) =>
          border(i === 0 ? '/' : i === wrapped.length - 1 ? '\\' : '|',
                 i === 0 ? '\\' : i === wrapped.length - 1 ? '/' : '|', l))

    return ok([
      line(seg('  ' + '_'.repeat(width + 2), 'text-fg')),
      ...body,
      line(seg('  ' + '-'.repeat(width + 2), 'text-fg')),
      line(seg('         \\   ^__^', 'text-fg-dim')),
      line(seg('          \\  (oo)\\_______', 'text-fg-dim')),
      line(seg('             (__)\\       )\\/\\', 'text-fg-dim')),
      line(seg('                 ||----w |', 'text-fg-dim')),
      line(seg('                 ||     ||', 'text-fg-dim')),
    ])
  },
}

function wrap(text: string, width: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    if ((current + ' ' + word).trim().length > width) { lines.push(current.trim()); current = word }
    else current += ' ' + word
  }
  if (current.trim()) lines.push(current.trim())
  return lines
}
