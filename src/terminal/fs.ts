import type { FsNode, FsRoot } from '../types'

/** Normalise an absolute path: collapse `.`, `..`, duplicate and trailing slashes. */
export function normalise(path: string): string {
  const parts: string[] = []
  for (const seg of path.split('/')) {
    if (seg === '' || seg === '.') continue
    if (seg === '..') { parts.pop(); continue }
    parts.push(seg)
  }
  return '/' + parts.join('/')
}

/**
 * Resolve user input against the current directory.
 * Handles `~`, `~/x`, absolute, relative, `.` and `..`.
 */
export function resolvePath(cwd: string, input: string, home: string): string {
  if (input === '~') return home
  if (input.startsWith('~/')) return normalise(home + '/' + input.slice(2))
  if (input.startsWith('/')) return normalise(input)
  return normalise(cwd + '/' + input)
}

/** Walk to a node by absolute path. Returns null if any segment is missing. */
export function getNode(root: FsNode, path: string): FsNode | null {
  const abs = normalise(path)
  if (abs === '/') return root

  let node: FsNode = root
  for (const seg of abs.split('/').slice(1)) {
    if (node.type !== 'dir' || !node.children) return null
    const next = node.children.find(c => c.name === seg)
    if (!next) return null
    node = next
  }
  return node
}

export function isDir(node: FsNode | null): boolean {
  return node?.type === 'dir'
}

/** Directory listing, dotfiles hidden unless `all`. Directories first, then name order. */
export function listDir(node: FsNode, all = false): FsNode[] {
  const children = (node.children ?? []).filter(c => all || !c.name.startsWith('.'))
  return [...children].sort((a, b) => {
    if (a.type === 'dir' && b.type !== 'dir') return -1
    if (a.type !== 'dir' && b.type === 'dir') return 1
    return a.name.localeCompare(b.name)
  })
}

/** Path shown in the prompt: home collapses to `~`. */
export function displayPath(path: string, home: string): string {
  if (path === home) return '~'
  if (path.startsWith(home + '/')) return '~' + path.slice(home.length)
  return path
}

/** Human-readable size, `ls -lh` style. */
export function humanSize(bytes: number): string {
  if (bytes < 1024) return String(bytes)
  const units = ['K', 'M', 'G']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++ }
  return (value >= 10 ? value.toFixed(0) : value.toFixed(1)) + units[unit]
}

/** Absolute path of every node under `root`, used by find and completion. */
export function walkPaths(node: FsNode, prefix = ''): string[] {
  const here = prefix === '' ? '/' : prefix
  const out = [here]
  if (node.type === 'dir') {
    for (const child of node.children ?? []) {
      out.push(...walkPaths(child, (prefix === '' ? '' : prefix) + '/' + child.name))
    }
  }
  return out
}

export function loadFs(data: unknown): FsRoot {
  return data as FsRoot
}
