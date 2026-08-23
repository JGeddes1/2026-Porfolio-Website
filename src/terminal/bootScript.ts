import content from '../content/content.json'

/**
 * Boot sequence script — DESIGN.md §3.
 *
 * Total budget is under 3.5s including the matrix wipe. A portfolio that makes
 * a recruiter wait loses, so timings here are deliberately tight and every
 * frame is skippable.
 */
export interface BootLine {
  text: string
  cls?: string
  /** Delay before this line appears, in ms. */
  delay: number
}

const host = content.profile.contact.website && content.profile.contact.website !== 'TODO'
  ? content.profile.contact.website.replace(/^https?:\/\//, '')
  : `${content.profile.host}.dev`

const services: [string, string][] = [
  ['OK', 'Started D-Bus System Message Bus.'],
  ['OK', 'Reached target Network.'],
  ['OK', 'Mounted /home/' + content.profile.handle + '.'],
  ['OK', 'Mounted /srv/projects.'],
  ['OK', 'Started Career History Service.'],
  ['OK', 'Started Skill Inventory Daemon.'],
  ['OK', 'Started Coffee Delivery Subsystem.'],
  ['OK', 'Listening on Recruiter Socket.'],
  ['OK', 'Started Uptime Monitor (self-hosted, naturally).'],
  ['OK', 'Reached target Multi-User System.'],
  ['OK', 'Reached target Employable.'],
]

export const bootScript: BootLine[] = [
  // The connection lines are paced like someone typing and waiting; the service
  // log then accelerates, which is the shape a real boot has.
  { text: `ssh visitor@${host}`, delay: 430, cls: 'text-fg' },
  { text: `visitor@${host}'s password: ********`, delay: 430, cls: 'text-fg-dim' },
  { text: '', delay: 200 },
  { text: `Linux ${content.profile.system.kernel} x86_64`, delay: 230, cls: 'text-fg-dim' },
  { text: '', delay: 130 },
  ...services.map(([tag, message], i) => ({
    text: `[  ${tag}  ] ${message}`,
    cls: 'boot-ok',
    delay: i < 2 ? 150 : 95,
  })),
  { text: '', delay: 160 },
]

/** Length of the matrix wipe that follows the log, in ms. */
export const WIPE_MS = 600

/**
 * Hard ceiling from DESIGN.md §3. Enforced by a test, so adding log lines
 * cannot quietly push the boot past the point where a visitor gives up.
 */
export const BOOT_BUDGET_MS = 3500

/** Sum of every delay, so the caller can size the matrix wipe against it. */
export const bootDuration = bootScript.reduce((total, l) => total + l.delay, 0)
