import type { FsRoot } from '../types'
import { getNode, listDir, resolvePath } from './fs'
import { commandNames } from './commands'

export interface Completion {
  /** The line as it should look after completing. */
  value: string
  /** Candidates to print when the completion is ambiguous (double-Tab). */
  candidates: string[]
}

/**
 * Tab completion — commands in the first position, paths everywhere else.
 * Completes to the longest common prefix when ambiguous, which is what bash
 * does and what muscle memory expects (DESIGN.md §5).
 */
export function complete(input: string, cwd: string, fs: FsRoot): Completion {
  const trailingSpace = /\s$/.test(input)
  const tokens = input.split(/\s+/).filter(Boolean)
  const completingNew = trailingSpace || tokens.length === 0
  const current = completingNew ? '' : tokens[tokens.length - 1]!
  const isFirst = tokens.length === 0 || (tokens.length === 1 && !trailingSpace)

  const matches = isFirst
    ? commandNames.filter(name => name.startsWith(current))
    : pathMatches(current, cwd, fs)

  if (matches.length === 0) return { value: input, candidates: [] }

  const prefix = longestCommonPrefix(matches)
  const head = completingNew ? input : input.slice(0, input.length - current.length)

  if (matches.length === 1) {
    const only = matches[0]!
    // A directory completes to a trailing slash so the next Tab descends.
    const suffix = only.endsWith('/') ? '' : ' '
    return { value: head + only + suffix, candidates: [] }
  }

  return { value: head + prefix, candidates: matches }
}

function pathMatches(current: string, cwd: string, fs: FsRoot): string[] {
  const slash = current.lastIndexOf('/')
  const dirPart = slash === -1 ? '' : current.slice(0, slash + 1)
  const namePart = slash === -1 ? current : current.slice(slash + 1)

  const dirPath = resolvePath(cwd, dirPart === '' ? '.' : dirPart, fs.home)
  const dir = getNode(fs.root, dirPath)
  if (!dir || dir.type !== 'dir') return []

  return listDir(dir, namePart.startsWith('.'))
    .filter(child => child.name.startsWith(namePart))
    .map(child => dirPart + child.name + (child.type === 'dir' ? '/' : ''))
}

function longestCommonPrefix(values: string[]): string {
  if (values.length === 0) return ''
  let prefix = values[0]!
  for (const value of values.slice(1)) {
    while (!value.startsWith(prefix)) prefix = prefix.slice(0, -1)
  }
  return prefix
}
