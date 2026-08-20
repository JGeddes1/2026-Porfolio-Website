/**
 * Shell input parser — a real tokenizer rather than two hardcoded cases
 * (DESIGN.md §5). Handles quoting and pipelines; that is the whole surface
 * the command set needs.
 */
export interface ParsedCommand {
  name: string
  args: string[]
}

/** Split a line into tokens, honouring single and double quotes. */
export function tokenise(input: string): string[] {
  const tokens: string[] = []
  let current = ''
  let quote: '"' | "'" | null = null
  let started = false

  for (let i = 0; i < input.length; i++) {
    const char = input[i]!

    if (quote) {
      if (char === quote) quote = null
      else current += char
      continue
    }

    if (char === '"' || char === "'") { quote = char; started = true; continue }

    if (char === ' ' || char === '\t') {
      if (started) { tokens.push(current); current = ''; started = false }
      continue
    }

    current += char
    started = true
  }

  if (started) tokens.push(current)
  return tokens
}

/** Parse a full line into a pipeline of commands. */
export function parse(input: string): ParsedCommand[] {
  return input
    .split('|')
    .map(segment => tokenise(segment.trim()))
    .filter(tokens => tokens.length > 0)
    .map(tokens => ({ name: tokens[0]!, args: tokens.slice(1) }))
}

/** Split flags from positional arguments. Supports `-la` bundles and `--long`. */
export function parseFlags(args: string[]): { flags: Set<string>, positional: string[] } {
  const flags = new Set<string>()
  const positional: string[] = []

  for (const arg of args) {
    if (arg.startsWith('--')) flags.add(arg.slice(2))
    else if (arg.startsWith('-') && arg.length > 1) for (const ch of arg.slice(1)) flags.add(ch)
    else positional.push(arg)
  }

  return { flags, positional }
}
