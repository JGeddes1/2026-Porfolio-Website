import type { Command } from '../output'
import { line, link, ok, seg } from '../output'
import { parseFlags } from '../parser'
import content from '../../content/content.json'

const { profile, skills, projects } = content

/** Stable pseudo-random from a string, so figures do not jitter between runs. */
function hash(value: string): number {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0
  return h
}

function yearsSince(date: string): number {
  const start = new Date(date).getTime()
  if (Number.isNaN(start)) return 0
  return (Date.now() - start) / (1000 * 60 * 60 * 24 * 365.25)
}

/** Projects as running processes — live ones are R, internal ones S. */
export const ps: Command = {
  name: 'ps',
  summary: 'list running projects',
  usage: 'ps [aux]',
  run() {
    // PIDs must be unique — a repeated one is the sort of detail this audience
    // notices immediately.
    const used = new Set<number>()
    const rows = projects.map((project, i) => {
      const seed = hash(project.slug)
      let pid = 1000 + i * 7 + (seed % 90)
      while (used.has(pid)) pid++
      used.add(pid)
      return {
        pid,
        cpu: ((seed % 240) / 100).toFixed(1),
        mem: ((seed % 90) / 10 + 0.4).toFixed(1),
        stat: project.status === 'live' ? 'R' : 'S',
        start: String(project.year),
        command: project.slug,
      }
    })

    return ok([
      line(seg('  PID USER      %CPU %MEM STAT START COMMAND', 'text-fg-dim')),
      ...rows.map(row => line(
        seg(String(row.pid).padStart(5) + ' ', 'text-fg-faint'),
        seg(profile.handle.padEnd(9) + ' ', 'text-fg-dim'),
        seg(row.cpu.padStart(4) + ' ', 'text-fg-dim'),
        seg(row.mem.padStart(4) + ' ', 'text-fg-dim'),
        seg(row.stat.padEnd(4) + ' ', row.stat === 'R' ? 'text-ok' : 'text-fg-dim'),
        seg(row.start.padEnd(5) + ' ', 'text-fg-dim'),
        link(row.command, `cat /srv/projects/${row.command}/README.md`, 'text-accent'),
      )),
    ])
  },
}

/** Skills as mounted filesystems. Use% is proficiency. */
export const df: Command = {
  name: 'df',
  summary: 'show skill usage, disk-style',
  usage: 'df [-h]',
  run() {
    const sorted = [...skills].sort((a, b) => b.level - a.level)
    const nameWidth = Math.max(...sorted.map(s => s.name.length)) + 12

    const bar = (level: number) => {
      const filled = Math.round(level / 10)
      return '[' + '#'.repeat(filled) + '-'.repeat(10 - filled) + ']'
    }

    return ok([
      // 14 columns of padding cover the usage bar that sits before the mount point.
      line(seg('Filesystem'.padEnd(nameWidth) + '  Size  Used Avail Use%' + ' '.repeat(14) + 'Mounted on', 'text-fg-dim')),
      ...sorted.map(skill => {
        const size = 100
        const used = skill.level
        return line(
          seg(`/dev/${skill.name}`.padEnd(nameWidth) + '  ', 'text-accent'),
          seg(`${size}G`.padStart(4) + ' ', 'text-fg-dim'),
          seg(`${used}G`.padStart(5) + ' ', 'text-fg-dim'),
          seg(`${size - used}G`.padStart(5) + ' ', 'text-fg-dim'),
          seg(`${used}%`.padStart(4) + ' ', used >= 65 ? 'text-ok' : used >= 45 ? 'text-warn' : 'text-fg-dim'),
          seg(bar(used) + ' ', 'text-fg-faint'),
          link(`/usr/local/bin/${skill.name}`, `cat /usr/local/bin/${skill.name}`, 'text-accent-2'),
        )
      }),
    ])
  },
}

export const top: Command = {
  name: 'top',
  summary: 'snapshot of what is running',
  run(_args, ctx) {
    const live = projects.filter(p => p.status === 'live').length
    const now = new Date().toLocaleTimeString()
    const psOut = ps.run([], ctx)

    return ok([
      line(
        seg(`top - ${now} up `, 'text-fg-dim'),
        seg(`${yearsSince(profile.system.uptimeSince).toFixed(1)} years`, 'text-accent'),
        seg(`,  1 user,  load average: 0.42, 0.31, 0.28`, 'text-fg-dim'),
      ),
      line(seg(`Tasks: ${projects.length} total, ${live} running, ${projects.length - live} sleeping`, 'text-fg-dim')),
      line(seg(`%Cpu(s):  4.1 us,  1.2 sy,  0.0 ni, 94.7 id`, 'text-fg-dim')),
      line(''),
      ...psOut.lines,
    ])
  },
}

export const htop: Command = { ...top, name: 'htop', summary: 'same, with feeling', hidden: true }

export const uname: Command = {
  name: 'uname',
  summary: 'system information',
  usage: 'uname [-a]',
  run(args) {
    const { flags } = parseFlags(args)
    if (!flags.has('a')) return ok([line('Linux')])
    return ok([line(
      seg('Linux '),
      seg(profile.host, 'text-accent'),
      seg(` ${profile.system.kernel} #1 SMP `),
      seg(new Date().toUTCString()),
      seg(' x86_64 GNU/Linux'),
    )])
  },
}

export const uptime: Command = {
  name: 'uptime',
  summary: 'how long this has been going',
  run() {
    const years = yearsSince(profile.system.uptimeSince)
    return ok([line(
      seg(` ${new Date().toLocaleTimeString()}  up `, 'text-fg-dim'),
      seg(`${years.toFixed(1)} years`, 'text-accent'),
      seg(`,  1 user,  load average: 0.42, 0.31, 0.28`, 'text-fg-dim'),
    )])
  },
}

export const date: Command = {
  name: 'date',
  summary: 'current date and time',
  hidden: true,
  run: () => ok([line(new Date().toString())]),
}

export const free: Command = {
  name: 'free',
  summary: 'memory, allegedly',
  hidden: true,
  run: () => ok([
    line(seg('               total        used        free      shared  available', 'text-fg-dim')),
    line(seg('Mem:        16777216     8123044     4210112      262144    8654172')),
    line(seg('Swap:        4194304           0     4194304')),
    line(''),
    line(seg('Caffeine:      running low', 'text-warn')),
  ]),
}
