/**
 * Static prerender — DESIGN.md §9.
 *
 * Renders every GUI route to real HTML so crawlers, LinkedIn unfurls and ATS
 * scrapers see full text. Hand-rolled rather than delegated to an SSG plugin:
 * the route set is fixed and known, and this removes a dependency that pins
 * react-router to an old major.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')

const { render, staticPaths, meta } = await import(
  path.join(DIST, 'server', 'entry-server.js')
)

const template = await readFile(path.join(DIST, 'index.html'), 'utf8')

const content = JSON.parse(await readFile(path.join(ROOT, 'src', 'content', 'content.json'), 'utf8'))
const { profile } = content
const SITE = (profile.contact.website || '').replace(/\/$/, '')

/**
 * Structured data. Without it a search engine has to guess that this page is
 * about a person; with it, the name, role, employer and profiles are stated.
 */
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  description: profile.tagline,
  url: SITE || undefined,
  email: `mailto:${profile.contact.email}`,
  address: { '@type': 'PostalAddress', addressLocality: profile.location },
  sameAs: [profile.contact.github, profile.contact.linkedin].filter(Boolean),
  worksFor: {
    '@type': 'Organization',
    name: content.career.jobs.find(j => j.end === null)?.org ?? undefined,
  },
  alumniOf: content.education.map(e => ({
    '@type': 'CollegeOrUniversity', name: e.institution,
  })),
  knowsAbout: content.skills.filter(s => s.level >= 55).map(s => s.name),
}

const escape = (s) => String(s).replace(/[&<>"]/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
))

for (const url of staticPaths) {
  const appHtml = render(url)
  const info = meta[url] ?? meta['/']

  let html = template
    .replace('<!--app-html-->', appHtml)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(info.title)}</title>`)
    .replace(
      /<meta name="description" content="[\s\S]*?" \/>/,
      `<meta name="description" content="${escape(info.description)}" />`,
    )
    .replace(
      /<meta property="og:title" content="[\s\S]*?" \/>/,
      `<meta property="og:title" content="${escape(info.title)}" />`,
    )
    .replace(
      /<meta property="og:description" content="[\s\S]*?" \/>/,
      `<meta property="og:description" content="${escape(info.description)}" />`,
    )

  // "/" is dist/index.html; everything else gets a directory index so static
  // hosts serve clean URLs without rewrite rules.
  // Canonical URL and, on the home page, the Person graph.
  const canonical = SITE ? `${SITE}${url === '/' ? '/' : url}` : null
  const head = [
    canonical ? `<link rel="canonical" href="${canonical}" />` : '',
    canonical ? `<meta property="og:url" content="${canonical}" />` : '',
    url === '/' ? `<script type="application/ld+json">${JSON.stringify(personLd)}</script>` : '',
  ].filter(Boolean).join('\n    ')

  // Social platforms do not resolve relative og:image paths.
  if (SITE) {
    html = html.replace(
      /<meta property="og:image" content="[^"]*" \/>/,
      `<meta property="og:image" content="${SITE}/media/og-card.png" />`,
    )
  }

  if (head) html = html.replace('</head>', `    ${head}\n  </head>`)

  const outPath = url === '/'
    ? path.join(DIST, 'index.html')
    : path.join(DIST, url.slice(1), 'index.html')

  await mkdir(path.dirname(outPath), { recursive: true })
  await writeFile(outPath, html)
  console.log(`  ${url.padEnd(32)} ${(html.length / 1024).toFixed(1)} KB`)
}

// robots.txt and sitemap.xml are generated, not maintained by hand, so they
// cannot drift out of step with the routes that actually exist.
const today = new Date().toISOString().slice(0, 10)

if (SITE) {
  const urls = staticPaths
    .filter(u => u !== '/404')
    .map(u => {
      const loc = `${SITE}${u === '/' ? '/' : u}`
      const priority = u === '/' ? '1.0' : u.startsWith('/projects/') ? '0.7' : '0.8'
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`
    })
    .join('\n')

  await writeFile(path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)

  await writeFile(path.join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

  console.log(`\nsitemap.xml   ${staticPaths.length - 1} urls`)
  console.log(`robots.txt    sitemap at ${SITE}/sitemap.xml`)
}

console.log(`\nprerendered ${staticPaths.length} routes`)
