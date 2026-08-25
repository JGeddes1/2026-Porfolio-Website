/**
 * Compiles /content into two build artifacts:
 *   src/content/fs.json       virtual filesystem the terminal walks (DESIGN.md §4)
 *   src/content/content.json  structured data the GUI routes render (DESIGN.md §7)
 *
 * Single source of truth: both modes are projections of the same authored files.
 * Adding a job means editing career.json — nothing else.
 */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const CONTENT = path.join(ROOT, 'content')
const OUT = path.join(ROOT, 'src', 'content')

/** Minimal frontmatter parser. Handles scalars, [inline, arrays] and `- ` / nested lists. */
function parseFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) return { data: {}, body: raw.trim() }

  const [, block, body] = match
  const data = {}
  const stack = [{ indent: -1, container: data }]

  for (const line of block.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const indent = line.length - line.trimStart().length
    const text = line.trim()

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop()
    const parent = stack[stack.length - 1].container

    if (text.startsWith('- ')) {
      const item = text.slice(2).trim()
      if (!Array.isArray(parent)) continue
      const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(item)
      if (kv) {
        const obj = { [kv[1]]: coerce(kv[2]) }
        parent.push(obj)
        stack.push({ indent, container: obj })
      } else {
        parent.push(coerce(item))
      }
      continue
    }

    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(text)
    if (!kv) continue
    const [, key, rest] = kv
    if (rest === '') {
      // Container: an empty value opens either a list or a map on following lines.
      const container = []
      parent[key] = container
      stack.push({ indent, container })
    } else {
      parent[key] = coerce(rest)
    }
  }

  // A container that collected no list items but has object keys is a map, not a list.
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v) && v.length === 0) data[k] = null
  }

  return { data, body: body.trim() }
}

function coerce(value) {
  const v = value.trim().replace(/^["'](.*)["']$/, '$1')
  if (v === '') return null
  if (v === 'true') return true
  if (v === 'false') return false
  if (v === 'null') return null
  if (/^\[.*\]$/.test(v)) {
    return v.slice(1, -1).split(',').map(s => coerce(s)).filter(s => s !== null)
  }
  if (/^-?\d+$/.test(v)) return Number(v)
  return v
}

// ---------------------------------------------------------------------------
// Filesystem node helpers
// ---------------------------------------------------------------------------

const dir = (name, children, meta = {}) => ({
  name, type: 'dir', perms: 'drwxr-xr-x', mtime: meta.mtime ?? today(), children, meta: meta.meta,
})
const file = (name, content, meta = {}) => ({
  name, type: 'file', perms: meta.perms ?? '-rw-r--r--',
  mtime: meta.mtime ?? today(), size: content.length, content, meta: meta.meta,
})
/** Skills are executables: size encodes proficiency, mtime encodes recency (DESIGN.md §4). */
const exe = (name, content, meta = {}) => ({
  name, type: 'exec', perms: '-rwxr-xr-x',
  mtime: meta.mtime ?? today(), size: meta.size ?? content.length, content, meta: meta.meta,
})

const today = () => new Date().toISOString().slice(0, 10)

/**
 * Render an earned date to the precision actually known. Recording "2024-01-01"
 * for a certificate whose month is unknown would assert a date nobody gave us.
 */
function formatEarned(cert) {
  if (!cert.earned) return 'unrecorded'
  const date = new Date(cert.earned)
  if (cert.precision === 'year') return String(date.getUTCFullYear())
  if (cert.precision === 'month') {
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  }
  return cert.earned
}

/** Wrap prose so a text file reads like one, preserving paragraph breaks. */
function wrapText(text, width) {
  const paragraphs = String(text).split(/\n{2,}/)
  const out = []

  for (const [i, paragraph] of paragraphs.entries()) {
    if (i > 0) out.push('')
    let current = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if ((current + ' ' + word).trim().length > width) { out.push(current.trim()); current = word }
      else current += ' ' + word
    }
    if (current.trim()) out.push(current.trim())
  }
  return out
}
const pad = (s, n) => String(s).padEnd(n)

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

const profile = JSON.parse(await readFile(path.join(CONTENT, 'profile.json'), 'utf8'))
const career = JSON.parse(await readFile(path.join(CONTENT, 'career.json'), 'utf8'))
const skillsDoc = JSON.parse(await readFile(path.join(CONTENT, 'skills.json'), 'utf8'))
const certsDoc = JSON.parse(await readFile(path.join(CONTENT, 'certifications.json'), 'utf8'))
const eduDoc = JSON.parse(await readFile(path.join(CONTENT, 'education.json'), 'utf8'))
const talksDoc = JSON.parse(await readFile(path.join(CONTENT, 'talks.json'), 'utf8'))

const projectFiles = (await readdir(path.join(CONTENT, 'projects'))).filter(f => f.endsWith('.md'))
const projects = []
for (const f of projectFiles) {
  const raw = await readFile(path.join(CONTENT, 'projects', f), 'utf8')
  const { data, body } = parseFrontmatter(raw)
  projects.push({ ...data, slug: data.slug ?? path.basename(f, '.md'), body })
}
projects.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))

/**
 * Read each referenced image's intrinsic size at build time.
 *
 * Two reasons: width and height attributes stop the page reflowing as images
 * load, and knowing the natural width lets the renderer cap display size so a
 * small UI capture is never upscaled into a blurry mess.
 */
for (const project of projects) {
  for (const image of project.images ?? []) {
    const file = path.join(ROOT, 'public', image.src.replace(/^\//, ''))
    try {
      const meta = await sharp(file).metadata()
      image.width = meta.width
      image.height = meta.height
    } catch {
      // check-content already blocks on a missing image; do not fail the build twice.
    }
  }
}

const { handle, host } = profile

/** Render one job's logLines as an actual log file body — the greppable surface. */
function renderCareerLog(job) {
  const header = `# ${job.role} @ ${job.org}\n# ${job.start} -> ${job.end ?? 'present'}\n\n`
  const lines = job.logLines.map(l => {
    const ts = l.ts.replace('T', ' ')
    return `${ts} [${pad(l.level, 5)}] ${pad(l.event, 9)} ${l.msg}`
  })
  return header + lines.join('\n') + '\n'
}

const careerLogs = career.jobs.map(job =>
  file(`${job.slug}.log`, renderCareerLog(job), {
    mtime: job.end ?? today(),
    meta: { kind: 'job', slug: job.slug },
  }),
)

const skillBins = skillsDoc.skills.map(s =>
  exe(s.name, `${s.name} — ${s.blurb}\ncategory: ${s.category}\nproficiency: ${s.level}/100\nlast used: ${s.lastUsed}\n`, {
    // Size in "bytes" is proficiency scaled, so `ls -la` sorts meaningfully.
    size: s.level * 1024,
    mtime: s.lastUsed,
    meta: { kind: 'skill', name: s.name, level: s.level, category: s.category },
  }),
)

const projectDirs = projects.map(p => dir(p.slug, [
  file('README.md', `# ${p.title}\n\n${p.summary ?? ''}\n\n${p.body}\n`, { meta: { kind: 'project', slug: p.slug } }),
  file('stack.txt', (p.stack ?? []).join('\n') + '\n'),
  dir('screenshots', (p.images ?? []).map((img, i) =>
    file(`${String(i + 1).padStart(2, '0')}.png`, '', {
      meta: { kind: 'image', src: img.src, alt: img.alt },
    }),
  )),
], { mtime: `${p.year ?? 2025}-01-01`, meta: { kind: 'project', slug: p.slug } }))

const certFiles = (certsDoc.certifications ?? []).map(cert => {
  const body = [
    `# ${cert.name}`,
    cert.code ? `code    : ${cert.code}` : null,
    `issuer  : ${cert.issuer}`,
    `earned  : ${formatEarned(cert)}`,
    `expires : ${cert.expires ?? 'does not expire'}`,
    cert.url ? `verify  : ${cert.url}` : null,
    cert.credentialId ? `id      : ${cert.credentialId}` : null,
    cert.image ? `scan    : ${cert.image}` : null,
    '',
    cert.blurb ?? '',
    '',
  ].filter(l => l !== null).join('\n')

  return file(`${cert.slug}.txt`, body, {
    mtime: cert.earned ?? today(),
    meta: { kind: 'certification', slug: cert.slug, url: cert.url ?? null },
  })
})

const eduFiles = (eduDoc.education ?? []).map(entry => {
  const body = [
    `# ${entry.qualification} ${entry.subject}`,
    `institution : ${entry.institution}`,
    `awarded     : ${entry.end ? String(entry.end).slice(0, 4) : 'unrecorded'}`,
    entry.grade ? `grade       : ${entry.grade}` : null,
    '',
    entry.note ?? '',
    ...(entry.subjects?.length ? ['', 'Subjects:', ...entry.subjects.map(x => `  - ${x}`)] : []),
    ...(entry.modules?.length ? ['', 'Modules:', ...entry.modules.map(x => `  - ${x}`)] : []),
    ...(entry.dissertation
      ? ['', 'Dissertation:', `  ${entry.dissertation.title}`, '', ...wrapText(entry.dissertation.summary, 76).map(l => `  ${l}`)]
      : []),
    '',
  ].filter(l => l !== null).join('\n')

  return file(`${entry.slug}.txt`, body, {
    mtime: entry.end ?? today(),
    meta: { kind: 'education', slug: entry.slug },
  })
})

const talkFiles = (talksDoc.talks ?? []).map(talk => {
  const body = [
    `# ${talk.title}`,
    `event    : ${talk.event}`,
    `role     : ${talk.role}`,
    `date     : ${formatEarned({ earned: talk.date, precision: talk.precision })}`,
    talk.location ? `location : ${talk.location}` : null,
    talk.organiser ? `host     : ${talk.organiser}` : null,
    talk.url ? `link     : ${talk.url}` : null,
    '',
    ...wrapText(talk.summary, 76),
    '',
  ].filter(l => l !== null).join('\n')

  return file(`${talk.slug}.txt`, body, {
    mtime: talk.date ?? today(),
    meta: { kind: 'talk', slug: talk.slug },
  })
})

const contactConf = [
  '# /etc/contact.conf',
  `email    = ${profile.contact.email}`,
  `github   = ${profile.contact.github}`,
  `linkedin = ${profile.contact.linkedin}`,
  `website  = ${profile.contact.website}`,
  '',
].join('\n')

const procStatus = [
  `Name:         ${profile.name}`,
  `Role:         ${profile.role}`,
  `State:        ${profile.availability.status === 'open' ? 'R (running, accepting connections)' : 'S (sleeping)'}`,
  `Availability: ${profile.availability.note}`,
  `Location:     ${profile.location}`,
  '',
].join('\n')

const fs = dir('/', [
  dir('home', [
    dir(handle, [
      file('about.txt', profile.about + '\n'),
      file('README.md', `# ${profile.name}\n\n${profile.role}\n\n${profile.tagline}\n\nType 'help' for commands, 'tour' for a guided walkthrough,\nor 'startx' if terminals aren't your thing.\n`),
      file('resume.pdf', '', { meta: { kind: 'download', href: '/media/resume.pdf' } }),
      file('.bashrc', "alias ll='ls -la'\nalias please='sudo'\n# if you are reading this, you are the target audience\n"),
    ]),
  ]),
  dir('var', [dir('log', [dir('career', careerLogs)])]),
  dir('usr', [dir('local', [dir('bin', skillBins)])]),
  dir('srv', [dir('projects', projectDirs)]),
  dir('etc', [
    file('contact.conf', contactConf),
    file('motd', `${profile.name} — ${profile.role}\n`),
  ]),
  dir('proc', [file('status', procStatus)]),
  dir('opt', [
    dir('certifications', certFiles),
    dir('education', eduFiles),
    dir('talks', talkFiles),
  ]),
])

// Machine-readable resume, served at /api/resume.json and returned by `curl`
// in the terminal. A real endpoint rather than a joke: anyone who thinks to
// try it gets something usable.
const resume = {
  name: profile.name,
  role: profile.role,
  location: profile.location,
  tagline: profile.tagline,
  available: profile.availability,
  contact: profile.contact,
  experience: career.jobs.map(job => ({
    org: job.org,
    role: job.role,
    start: job.start,
    end: job.end,
    summary: job.summary,
    stack: job.stack,
    highlights: job.logLines
      .filter(l => l.event !== 'hired' && l.event !== 'promoted')
      .map(l => ({ date: l.ts.slice(0, 10), level: l.level, event: l.event, detail: l.msg })),
    // dateSource is authoring metadata and is deliberately not published.
  })),
  skills: skillsDoc.skills.map(s => ({ name: s.name, category: s.category, level: s.level, lastUsed: s.lastUsed })),
  certifications: (certsDoc.certifications ?? []).map(c => ({
    name: c.name, code: c.code ?? null, issuer: c.issuer, earned: c.earned, url: c.url ?? null,
  })),
  talks: (talksDoc.talks ?? []).map(t => ({
    title: t.title, event: t.event, role: t.role, date: t.date,
    location: t.location ?? null, organiser: t.organiser ?? null, url: t.url ?? null,
  })),
  education: (eduDoc.education ?? []).map(e => ({
    qualification: e.qualification, subject: e.subject, institution: e.institution,
    awarded: e.end, grade: e.grade ?? null,
  })),
  projects: projects.map(p => ({
    slug: p.slug, title: p.title, year: p.year, role: p.role,
    status: p.status, summary: p.summary, stack: p.stack,
  })),
  generated: new Date().toISOString().slice(0, 10),
}

await mkdir(path.join(ROOT, 'public', 'api'), { recursive: true })
await writeFile(path.join(ROOT, 'public', 'api', 'resume.json'), JSON.stringify(resume, null, 2))

await mkdir(OUT, { recursive: true })
await writeFile(path.join(OUT, 'fs.json'), JSON.stringify({ root: fs, home: `/home/${handle}`, user: handle, host }, null, 2))
// Strip authoring metadata before it ships to the browser.
const publicCareer = {
  ...career,
  jobs: career.jobs.map(job => ({
    ...job,
    logLines: job.logLines.map(({ dateSource, ...line }) => line),
  })),
}

await writeFile(path.join(OUT, 'content.json'), JSON.stringify({
  profile, career: publicCareer, skills: skillsDoc.skills, projects,
  certifications: certsDoc.certifications ?? [],
  education: eduDoc.education ?? [],
  talks: talksDoc.talks ?? [],
}, null, 2))

const count = (n) => n.type === 'dir' ? 1 + (n.children ?? []).reduce((a, c) => a + count(c), 0) : 1
console.log(`fs.json      ${count(fs)} nodes`)
console.log(`content.json ${projects.length} projects, ${career.jobs.length} jobs, ${skillsDoc.skills.length} skills`)
console.log(`resume.json  ${(JSON.stringify(resume).length / 1024).toFixed(1)} KB at /api/resume.json`)
console.log(`             ${certFiles.length} certifications, ${eduFiles.length} education, ${talkFiles.length} talks`)
