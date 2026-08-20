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
  const outPath = url === '/'
    ? path.join(DIST, 'index.html')
    : path.join(DIST, url.slice(1), 'index.html')

  await mkdir(path.dirname(outPath), { recursive: true })
  await writeFile(outPath, html)
  console.log(`  ${url.padEnd(32)} ${(html.length / 1024).toFixed(1)} KB`)
}

console.log(`\nprerendered ${staticPaths.length} routes`)
