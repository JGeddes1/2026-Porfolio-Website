import type { Command } from '../output'
import { fail, fromText, line, ok, seg } from '../output'
import { getNode, resolvePath } from '../fs'

/**
 * grep over the career logs is the demo moment (DESIGN.md §4) — so it reads
 * both piped stdin and files, and highlights the match rather than just
 * filtering.
 */
export const grep: Command = {
  name: 'grep',
  summary: 'search text — try: grep incident /var/log/career/*',
  usage: 'grep [-i] <pattern> [file...]',
  run(args, ctx) {
    const flags = args.filter(a => a.startsWith('-'))
    const rest = args.filter(a => !a.startsWith('-'))
    const insensitive = flags.some(f => f.includes('i'))
    const pattern = rest[0]

    if (!pattern) return fail('grep: missing pattern')

    let regex: RegExp
    try {
      regex = new RegExp(pattern, insensitive ? 'gi' : 'g')
    } catch {
      return fail(`grep: invalid pattern: ${pattern}`)
    }

    /** Collect [label, content] pairs from stdin or from named files/globs. */
    const sources: [string, string][] = []
    if (rest.length > 1) {
      for (const target of rest.slice(1)) {
        const expanded = expandGlob(target, ctx)
        if (expanded.length === 0) {
          return fail(`grep: ${target}: No such file or directory`)
        }
        for (const path of expanded) {
          const node = getNode(ctx.fs.root, path)
          if (!node || node.type === 'dir') continue
          sources.push([path, node.content ?? ''])
        }
      }
    } else if (ctx.stdin !== undefined) {
      sources.push(['', ctx.stdin])
    } else {
      return fail('grep: no input — pipe something in or name a file')
    }

    const multi = sources.length > 1
    const out = []

    for (const [label, body] of sources) {
      for (const raw of body.split('\n')) {
        regex.lastIndex = 0
        if (!regex.test(raw)) continue
        regex.lastIndex = 0

        const segments = []
        if (multi) segments.push(seg(label.split('/').pop() + ': ', 'text-accent-2'))

        // Highlight every match inside the line.
        let last = 0
        for (const match of raw.matchAll(regex)) {
          const at = match.index ?? 0
          if (at > last) segments.push(seg(raw.slice(last, at)))
          segments.push(seg(match[0], 'bg-accent/25 text-accent'))
          last = at + match[0].length
        }
        segments.push(seg(raw.slice(last)))
        out.push(segments)
      }
    }

    if (out.length === 0) return { lines: [], code: 1 }
    return ok(out)
  },
}

/** Minimal glob: trailing `*` or `dir/*`. Enough for `grep x /var/log/career/*`. */
function expandGlob(target: string, ctx: Parameters<Command['run']>[1]): string[] {
  if (!target.includes('*')) {
    const path = resolvePath(ctx.cwd, target, ctx.fs.home)
    const node = getNode(ctx.fs.root, path)
    if (!node) return []
    if (node.type === 'dir') {
      return (node.children ?? []).filter(c => c.type !== 'dir').map(c => path.replace(/\/$/, '') + '/' + c.name)
    }
    return [path]
  }

  const dirPart = target.slice(0, target.lastIndexOf('/') + 1) || '.'
  const pattern = target.slice(target.lastIndexOf('/') + 1)
  const dirPath = resolvePath(ctx.cwd, dirPart, ctx.fs.home)
  const dir = getNode(ctx.fs.root, dirPath)
  if (!dir || dir.type !== 'dir') return []

  const rx = new RegExp('^' + pattern.split('*').map(escapeRegex).join('.*') + '$')
  return (dir.children ?? [])
    .filter(c => c.type !== 'dir' && rx.test(c.name))
    .map(c => (dirPath === '/' ? '' : dirPath) + '/' + c.name)
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const echo: Command = {
  name: 'echo',
  summary: 'print arguments',
  hidden: true,
  run: args => ok([line(args.join(' '))]),
}

export const wc: Command = {
  name: 'wc',
  summary: 'count lines',
  hidden: true,
  run(args, ctx) {
    const body = ctx.stdin
    if (body === undefined) return fail('wc: no input')
    const lines = body === '' ? 0 : body.split('\n').length
    return ok(fromText(String(lines)))
  },
}
