/**
 * Content validator.
 *
 * The site is only as good as /content, and placeholder text is the one defect
 * that looks fine in every build and ruins the site in front of a real reader.
 * This reports exactly what is still unwritten.
 *
 *   node scripts/check-content.mjs            report, always exits 0
 *   node scripts/check-content.mjs --strict   exits 1 if anything is unresolved
 */
import { readFile, readdir, access } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const CONTENT = path.join(ROOT, 'content')
const PUBLIC = path.join(ROOT, 'public')
const strict = process.argv.includes('--strict')

const blockers = []
const warnings = []
const block = (where, msg) => blockers.push(`${where}: ${msg}`)
const warn = (where, msg) => warnings.push(`${where}: ${msg}`)

const isTodo = (v) => typeof v === 'string' && /^\s*TODO\b|—\s*TODO|\bTODO\b/i.test(v)
const isDate = (v) => typeof v === 'string' && !Number.isNaN(new Date(v).getTime())
const exists = async (p) => access(p).then(() => true, () => false)

// --- profile ---------------------------------------------------------------
const profile = JSON.parse(await readFile(path.join(CONTENT, 'profile.json'), 'utf8'))

for (const key of ['tagline', 'about', 'location']) {
  if (isTodo(profile[key])) block('profile.json', `${key} is still TODO`)
}
if (isTodo(profile.availability?.note)) block('profile.json', 'availability.note is still TODO')
if (!isDate(profile.system?.uptimeSince)) {
  block('profile.json', 'system.uptimeSince must be a real date (YYYY-MM-DD) — it drives the neofetch uptime line')
}
for (const [key, value] of Object.entries(profile.contact ?? {})) {
  if (isTodo(value)) warn('profile.json', `contact.${key} is TODO — it will be hidden until filled`)
  else if (key !== 'email' && value && !/^https?:\/\//.test(value)) {
    warn('profile.json', `contact.${key} should be a full URL starting with https://`)
  }
}
if (profile.about && profile.about.split('\n\n').length < 2 && !isTodo(profile.about)) {
  warn('profile.json', 'about is a single paragraph — the GUI About page splits on blank lines')
}

// --- career ----------------------------------------------------------------
const career = JSON.parse(await readFile(path.join(CONTENT, 'career.json'), 'utf8'))
const LEVELS = new Set(['INFO', 'WARN', 'OK', 'ERROR'])

for (const job of career.jobs ?? []) {
  const where = `career.json[${job.slug}]`
  for (const key of ['org', 'role', 'summary']) {
    if (isTodo(job[key])) block(where, `${key} is still TODO`)
  }
  if (!isDate(job.start)) block(where, 'start is not a valid date')
  if (job.end !== null && !isDate(job.end)) block(where, 'end must be a date or null for current role')
  if (isDate(job.start) && isDate(job.end) && new Date(job.end) < new Date(job.start)) {
    block(where, 'end is before start')
  }
  if (!job.stack?.length) warn(where, 'stack is empty')

  const lines = job.logLines ?? []
  if (lines.length < 3) block(where, `only ${lines.length} log lines — aim for 4-6, they are the best thing on the site`)
  if (!lines.some(l => /\d/.test(l.msg) && !isTodo(l.msg))) {
    warn(where, 'no log line contains a number — at least one should quantify something')
  }
  for (const l of lines) {
    if (isTodo(l.msg)) block(where, `log line "${l.event}" is still TODO`)
    if (!isDate(l.ts)) block(where, `log line timestamp "${l.ts}" is invalid`)
    if (!LEVELS.has(l.level)) block(where, `log level "${l.level}" is not one of ${[...LEVELS].join(', ')}`)
    if (isDate(l.ts) && isDate(job.start) && new Date(l.ts) < new Date(job.start)) {
      warn(where, `log line ${l.ts} predates the job start`)
    }
  }
}

// Report how much of the timeline is evidenced rather than estimated.
for (const job of career.jobs ?? []) {
  const lines = job.logLines ?? []
  const estimated = lines.filter(l => (l.dateSource ?? 'estimated') === 'estimated').length
  if (lines.length > 0 && estimated / lines.length > 0.5) {
    warn(`career.json[${job.slug}]`,
      `${estimated} of ${lines.length} dates are estimated rather than evidenced — fine for a stylised log, worth knowing before quoting one in an interview`)
  }
}

const slugs = (career.jobs ?? []).map(j => j.slug)
if (new Set(slugs).size !== slugs.length) block('career.json', 'duplicate job slugs')

// --- skills ----------------------------------------------------------------
const { skills } = JSON.parse(await readFile(path.join(CONTENT, 'skills.json'), 'utf8'))

for (const skill of skills ?? []) {
  const where = `skills.json[${skill.name}]`
  if (isTodo(skill.blurb)) warn(where, 'blurb is still TODO')
  if (typeof skill.level !== 'number' || skill.level < 0 || skill.level > 100) {
    block(where, 'level must be a number 0-100')
  }
  if (!isDate(skill.lastUsed)) block(where, 'lastUsed is not a valid date')
  else if (new Date(skill.lastUsed) > new Date()) warn(where, 'lastUsed is in the future')
}
if (skills?.every(s => s.level >= 60)) {
  warn('skills.json', 'every skill is 60+ — a flat honest range reads better than an all-strong one')
}

// --- certifications --------------------------------------------------------
const certs = JSON.parse(await readFile(path.join(CONTENT, 'certifications.json'), 'utf8')).certifications ?? []

for (const cert of certs) {
  const where = `certifications.json[${cert.slug}]`
  for (const key of ['name', 'issuer']) {
    if (!cert[key] || isTodo(cert[key])) block(where, `${key} is missing or TODO`)
  }
  if (!cert.earned) warn(where, 'earned date is not recorded — it shows as "unrecorded" in /opt/certifications')
  else if (!['year', 'month', 'day'].includes(cert.precision ?? 'day')) {
    block(where, `precision must be year, month or day (got "${cert.precision}")`)
  }
  else if (!isDate(cert.earned)) block(where, 'earned is not a valid date')
  if (cert.expires && !isDate(cert.expires)) block(where, 'expires must be a date or null')
  if (cert.expires && new Date(cert.expires) < new Date()) warn(where, 'this certification has expired')
  if (cert.url && !/^https:\/\//.test(cert.url)) warn(where, 'verification URL should be https')
  if (!cert.url && !cert.credentialId && !cert.image) {
    warn(where, 'no verification URL or credential ID — a credential nobody can check is worth less')
  }
}

// --- talks -----------------------------------------------------------------
const talks = JSON.parse(await readFile(path.join(CONTENT, 'talks.json'), 'utf8')).talks ?? []

for (const talk of talks) {
  const where = `talks.json[${talk.slug}]`
  for (const key of ['title', 'event', 'role', 'summary']) {
    if (!talk[key] || isTodo(talk[key])) block(where, `${key} is missing or TODO`)
  }
  if (!isDate(talk.date)) block(where, 'date is not valid')
  else if (!['year', 'month', 'day'].includes(talk.precision ?? 'day')) {
    block(where, `precision must be year, month or day (got "${talk.precision}")`)
  }
  if (!talk.location) warn(where, 'no location recorded')
}

// --- education -------------------------------------------------------------
const education = JSON.parse(await readFile(path.join(CONTENT, 'education.json'), 'utf8')).education ?? []

for (const entry of education) {
  const where = `education.json[${entry.slug}]`
  for (const key of ['qualification', 'subject', 'institution']) {
    if (!entry[key] || isTodo(entry[key])) block(where, `${key} is missing or TODO`)
  }
  if (isTodo(entry.note)) warn(where, 'note is still TODO')
  if (entry.end && !isDate(entry.end)) block(where, 'end is not a valid date')
}

// --- projects --------------------------------------------------------------
const files = (await readdir(path.join(CONTENT, 'projects'))).filter(f => f.endsWith('.md'))
if (files.length === 0) block('content/projects', 'no project files')

for (const file of files) {
  const where = `projects/${file}`
  const raw = await readFile(path.join(CONTENT, 'projects', file), 'utf8')
  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!fm) { block(where, 'missing frontmatter block'); continue }

  const [, front, body] = fm
  const field = (name) => {
    const m = new RegExp(`^${name}:\\s*(.*)$`, 'm').exec(front)
    return m ? m[1].trim() : null
  }

  for (const key of ['title', 'summary', 'role']) {
    if (isTodo(field(key))) block(where, `${key} is still TODO`)
  }
  const slug = field('slug')
  if (slug && slug !== path.basename(file, '.md')) {
    block(where, `slug "${slug}" does not match filename`)
  }
  if (/^\s*TODO/m.test(body)) block(where, 'body still contains TODO sections')
  if (body.trim().length < 200 && !/TODO/.test(body)) {
    warn(where, 'body is very short — the writeup is what makes a project credible')
  }
  const stack = field('stack')
  if (!stack || /TODO/.test(stack) || stack === '[]') block(where, 'stack is empty or TODO')

  // Image references must resolve to real files.
  for (const m of front.matchAll(/src:\s*(\S+)/g)) {
    const src = m[1]
    if (!src.startsWith('/')) { warn(where, `image src "${src}" should start with /`); continue }
    if (!await exists(path.join(PUBLIC, src.slice(1)))) {
      block(where, `image "${src}" is referenced but not on disk`)
    }
  }
}

// --- assets ----------------------------------------------------------------
if (!await exists(path.join(PUBLIC, 'media', 'resume.pdf'))) {
  warn('public/media', 'resume.pdf missing — ~/resume.pdf offers a download that will 404')
}
if (!await exists(path.join(PUBLIC, 'media', 'og-card.png'))) {
  warn('public/media', 'og-card.png missing — every LinkedIn and Slack share will have no preview image')
}

// --- report ----------------------------------------------------------------
const bar = '─'.repeat(64)
console.log(`\n${bar}\ncontent check\n${bar}`)

if (blockers.length) {
  console.log(`\n  BLOCKING (${blockers.length}) — placeholder or invalid, do not ship\n`)
  for (const b of blockers) console.log(`    · ${b}`)
}
if (warnings.length) {
  console.log(`\n  WARNINGS (${warnings.length}) — worth fixing\n`)
  for (const w of warnings) console.log(`    · ${w}`)
}
if (!blockers.length && !warnings.length) console.log('\n  all content complete\n')
else console.log(`\n${bar}\n  ${blockers.length} blocking, ${warnings.length} warnings\n${bar}\n`)

if (strict && blockers.length) process.exit(1)
