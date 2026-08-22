import type { Command } from '../output'
import { line, link, ok, seg } from '../output'
import { cat, cd, find, ls, pwd, tree } from './filesystem'
import { clear, contact, exit, history, neofetch, startx, tour, whoami } from './info'
import { echo, grep, wc } from './text'
import { crt, matrix } from './effects'
import { date, df, free, htop, ps, top, uname, uptime } from './system'
import { curl, ping, ssh, wget } from './net'
import { makeMan } from './man'
import { cowsay, fortune, nano, quit, quitPlain, rm, sl, sudo, vim, writeQuit } from './fun'

const help: Command = {
  name: 'help',
  summary: 'show this list',
  run() {
    const visible = list.filter(c => !c.hidden)
    const width = Math.max(...visible.map(c => (c.usage ?? c.name).length))

    return ok([
      line(seg('Available commands', 'text-accent glow')),
      line(''),
      ...visible.map(command => line(
        seg('  '),
        link((command.usage ?? command.name).padEnd(width), command.name, 'text-accent-2'),
        seg('  ' + command.summary, 'text-fg-dim'),
      )),
      line(''),
      line(seg('Tab completes. Up/Down walks history. Everything printed in blue is clickable.', 'text-fg-dim')),
      line(
        seg('Not a terminal person? Run ', 'text-fg-dim'),
        link('tour', 'tour', 'text-accent'),
        seg(' for a guided walkthrough, or ', 'text-fg-dim'),
        link('startx', 'startx', 'text-accent'),
        seg(' for the normal site.', 'text-fg-dim'),
      ),
    ])
  },
}

const list: Command[] = [
  // Tier 1 — the core set
  help, ls, cd, pwd, cat, tree, grep, find,
  // Tier 2 — the sysadmin view of the same data
  whoami, contact, neofetch, ps, df, top, uname, uptime, curl, wget, history, clear,
  // Navigation out
  tour, startx, exit, crt, matrix,
  // Hidden: aliases, plumbing and easter eggs
  echo, wc, date, free, htop, ping, ssh,
  sudo, rm, vim, quit, quitPlain, writeQuit, nano, sl, fortune, cowsay,
]

export const commands = new Map(list.map(c => [c.name, c]))

// `man` reads the registry, so it is built after the map exists and then
// registered into it. Every command documents itself for free.
const man = makeMan(commands)
list.push(man)
commands.set(man.name, man)
export const commandNames = list.filter(c => !c.hidden).map(c => c.name)

/** Levenshtein-lite: good enough to power "Did you mean …?" (DESIGN.md §5). */
export function suggest(input: string): string | null {
  let best: string | null = null
  let bestScore = Infinity

  for (const name of commandNames) {
    const score = distance(input, name)
    if (score < bestScore) { bestScore = score; best = name }
  }

  return bestScore <= Math.max(2, Math.floor(input.length / 3)) ? best : null
}

function distance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) rows[0]![j] = j

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      rows[i]![j] = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost)
    }
  }
  return rows[a.length]![b.length]!
}
