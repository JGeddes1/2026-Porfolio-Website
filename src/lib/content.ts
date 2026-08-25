import raw from '../content/content.json'
import type { Content } from '../types'

/**
 * Single typed entry point to the compiled content. The JSON module's inferred
 * type is not useful — optional fields that happen to be absent everywhere
 * infer as `null` — so it is asserted to the authored shape once, here.
 */
export const content = raw as unknown as Content

export const profile = content.profile
export const jobs = content.career.jobs
export const skills = content.skills
export const projects = [...content.projects].sort((a, b) => a.order - b.order)
export const certifications = content.certifications ?? []
export const education = content.education ?? []
export const talks = content.talks ?? []

/** Render a date only as precisely as it is actually known. */
export function formatKnownDate(value: string, precision?: 'year' | 'month' | 'day'): string {
  const date = new Date(value)
  if (precision === 'year') return String(date.getUTCFullYear())
  if (precision === 'month') {
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  }
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
export const featured = projects.filter(p => p.featured)

/** Most recent log lines across every job, newest first. */
export function recentActivity(limit = 5) {
  return jobs
    .flatMap(job => job.logLines.map(line => ({ ...line, org: job.org, role: job.role })))
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, limit)
}

export function formatRange(start: string, end: string | null): string {
  const fmt = (value: string) =>
    new Date(value).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
  return `${fmt(start)} — ${end ? fmt(end) : 'present'}`
}

export const skillsByCategory = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
  (acc[skill.category] ??= []).push(skill)
  return acc
}, {})
