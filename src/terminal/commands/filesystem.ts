import type { Command } from '../output'
import { fail, line, link, ok, seg } from '../output'
import { displayPath, getNode, humanSize, listDir, normalise, resolvePath, walkPaths } from '../fs'
import { parseFlags } from '../parser'
import type { FsNode } from '../../types'

/** Colour a node the way a real `ls --color` would: dirs blue, executables green. */
function nodeClass(node: FsNode): string {
  if (node.type === 'dir') return 'text-accent-2 font-medium'
  if (node.type === 'exec') return 'text-accent'
  return ''
}

function nodeLink(node: FsNode, path: string) {
  const command = node.type === 'dir' ? `cd ${path}` : `cat ${path}`
  return link(node.name + (node.type === 'dir' ? '/' : ''), command, nodeClass(node))
}

export const ls: Command = {
  name: 'ls',
  summary: 'list directory contents',
  usage: 'ls [-la] [path]',
  run(args, ctx) {
    const { flags, positional } = parseFlags(args)
    const target = positional[0] ?? '.'
    const path = resolvePath(ctx.cwd, target, ctx.fs.home)
    const node = getNode(ctx.fs.root, path)

    if (!node) return fail(`ls: cannot access '${target}': No such file or directory`)
    if (node.type !== 'dir') return ok([line(nodeLink(node, path))])

    const entries = listDir(node, flags.has('a'))
    if (entries.length === 0) return ok()

    const long = flags.has('l')
    if (!long) {
      // One entry per line when piping or when -1 is given, matching real ls,
      // which only columnises for a tty. `ls | grep x` depends on this.
      if (ctx.piped || flags.has('1')) {
        return ok(entries.map(entry => line(nodeLink(entry, normalise(path + '/' + entry.name)))))
      }
      const row = entries.flatMap((entry, i) => [
        nodeLink(entry, normalise(path + '/' + entry.name)),
        seg(i === entries.length - 1 ? '' : '  '),
      ])
      return ok([row])
    }

    const sizeWidth = Math.max(...entries.map(e => humanSize(e.size ?? 0).length))
    return ok(entries.map(entry => line(
      seg(entry.perms + ' ', 'text-fg-faint'),
      seg(humanSize(entry.size ?? 0).padStart(sizeWidth) + ' ', 'text-fg-dim'),
      seg(entry.mtime + ' ', 'text-fg-dim'),
      nodeLink(entry, normalise(path + '/' + entry.name)),
    )))
  },
}

export const cd: Command = {
  name: 'cd',
  summary: 'change directory',
  usage: 'cd [path|-]',
  run(args, ctx) {
    const target = args[0]

    if (!target || target === '~') { ctx.setCwd(ctx.fs.home); return ok() }
    if (target === '-') {
      ctx.setCwd(ctx.prevCwd)
      return ok([line(seg(displayPath(ctx.prevCwd, ctx.fs.home), 'text-accent-2'))])
    }

    const path = resolvePath(ctx.cwd, target, ctx.fs.home)
    const node = getNode(ctx.fs.root, path)

    if (!node) return fail(`cd: ${target}: No such file or directory`)
    if (node.type !== 'dir') return fail(`cd: ${target}: Not a directory`)

    ctx.setCwd(path)
    return ok()
  },
}

export const pwd: Command = {
  name: 'pwd',
  summary: 'print working directory',
  run: (_args, ctx) => ok([line(ctx.cwd)]),
}

export const cat: Command = {
  name: 'cat',
  summary: 'print a file',
  usage: 'cat <file>',
  run(args, ctx) {
    if (args.length === 0) {
      // `cat` with no file but piped input behaves as a pass-through.
      if (ctx.stdin !== undefined) return ok(ctx.stdin.split('\n').map(l => line(l)))
      return fail('cat: missing operand')
    }

    const out = []
    for (const target of args) {
      const path = resolvePath(ctx.cwd, target, ctx.fs.home)
      const node = getNode(ctx.fs.root, path)

      if (!node) return fail(`cat: ${target}: No such file or directory`)
      if (node.type === 'dir') return fail(`cat: ${target}: Is a directory`)

      // Screenshots and the resume are real assets, not text — offer the file.
      const kind = node.meta?.kind
      if (kind === 'image' || kind === 'download') {
        const href = String(node.meta?.src ?? node.meta?.href ?? '')
        out.push(line(
          seg(`${node.name}: binary file — `, 'text-fg-dim'),
          { text: 'open', run: `__open ${href}`, cls: 'text-accent-2 underline' },
        ))
        continue
      }

      out.push(...(node.content ?? '').replace(/\n$/, '').split('\n').map(l => line(l)))
    }
    return ok(out)
  },
}

export const tree: Command = {
  name: 'tree',
  summary: 'list contents recursively',
  usage: 'tree [path]',
  run(args, ctx) {
    const target = args[0] ?? '.'
    const path = resolvePath(ctx.cwd, target, ctx.fs.home)
    const node = getNode(ctx.fs.root, path)

    if (!node) return fail(`tree: ${target}: No such file or directory`)

    const out = [line(seg(displayPath(path, ctx.fs.home), 'text-accent-2 font-medium'))]
    let dirs = 0
    let files = 0

    const walk = (current: FsNode, prefix: string, currentPath: string) => {
      const entries = listDir(current)
      entries.forEach((entry, i) => {
        const last = i === entries.length - 1
        const childPath = normalise(currentPath + '/' + entry.name)
        out.push(line(
          seg(prefix + (last ? '└── ' : '├── '), 'text-fg-faint'),
          nodeLink(entry, childPath),
        ))
        if (entry.type === 'dir') {
          dirs++
          walk(entry, prefix + (last ? '    ' : '│   '), childPath)
        } else {
          files++
        }
      })
    }

    if (node.type === 'dir') walk(node, '', path)
    out.push(line(''))
    out.push(line(seg(`${dirs} directories, ${files} files`, 'text-fg-dim')))
    return ok(out)
  },
}

export const find: Command = {
  name: 'find',
  summary: 'search for files by name',
  usage: 'find [path] [-name pattern]',
  run(args, ctx) {
    const nameIndex = args.indexOf('-name')
    const pattern = nameIndex === -1 ? null : args[nameIndex + 1]
    // Skip the value belonging to -name, but only when -name was actually given
    // — otherwise nameIndex + 1 is 0 and the first positional path is dropped.
    const patternIndex = nameIndex === -1 ? -1 : nameIndex + 1
    const target = args.find((a, i) => !a.startsWith('-') && i !== patternIndex) ?? '.'

    const path = resolvePath(ctx.cwd, target, ctx.fs.home)
    const node = getNode(ctx.fs.root, path)
    if (!node) return fail(`find: '${target}': No such file or directory`)

    let matcher: RegExp | null = null
    if (pattern) {
      const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&')
      matcher = new RegExp('^' + escaped.split('*').join('.*') + '$')
    }

    const base = path === '/' ? '' : path
    const results = walkPaths(node, base)
      .filter(p => !matcher || matcher.test(p.split('/').pop() ?? ''))

    if (results.length === 0) return { lines: [], code: 1 }

    return ok(results.map(result => {
      const found = getNode(ctx.fs.root, result)
      return line(found && found.type !== 'dir'
        ? link(result, `cat ${result}`, 'text-fg')
        : link(result, `cd ${result}`, 'text-accent-2'))
    }))
  },
}
