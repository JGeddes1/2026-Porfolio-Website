/**
 * Render the Open Graph share card.
 *
 * Built from the same content and the same palette as the site, so it cannot
 * drift when the tagline changes — and drawn as SVG rather than screenshotted,
 * which keeps it a dependency-light build step.
 *
 *   node scripts/build-og-card.mjs
 */
import sharp from 'sharp'
import { readFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const content = JSON.parse(await readFile(path.join(ROOT, 'src/content/content.json'), 'utf8'))
const { profile } = content

const W = 1200
const H = 630

const escape = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))

/** Wrap by estimated advance width, since SVG cannot reflow text itself. */
function wrap(text, maxChars) {
  const out = []
  let line = ''
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > maxChars) { out.push(line.trim()); line = word }
    else line += ' ' + word
  }
  if (line.trim()) out.push(line.trim())
  return out
}

const tagline = wrap(profile.tagline, 52).slice(0, 3)
const prompt = `${profile.handle}@${profile.host}:~$`

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4ade80" stop-opacity="0.10"/>
      <stop offset="55%" stop-color="#4ade80" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="#0b0e14"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>

  <!-- Scanlines, matching the CRT layer on the site. -->
  ${Array.from({ length: Math.floor(H / 4) }, (_, i) =>
    `<rect x="0" y="${i * 4}" width="${W}" height="1" fill="#000" opacity="0.16"/>`).join('')}

  <rect x="0" y="0" width="${W}" height="6" fill="#4ade80"/>

  <text x="80" y="132" font-family="JetBrains Mono, ui-monospace, monospace" font-size="26" fill="#4ade80">${escape(prompt)}</text>
  <rect x="${80 + prompt.length * 15.6 + 12}" y="112" width="13" height="26" fill="#c8d3e0"/>

  <text x="80" y="248" font-family="JetBrains Mono, ui-monospace, monospace" font-size="76" font-weight="700" fill="#c8d3e0">${escape(profile.name)}</text>
  <text x="80" y="300" font-family="JetBrains Mono, ui-monospace, monospace" font-size="30" fill="#4ade80">${escape(profile.role)}</text>

  ${tagline.map((l, i) =>
    `<text x="80" y="${376 + i * 42}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="27" fill="#95a0af">${escape(l)}</text>`).join('\n  ')}

  <text x="80" y="${H - 62}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="24" fill="#828893">${escape(profile.location)}</text>
  <text x="${W - 80}" y="${H - 62}" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="24" fill="#7aa2f7">${escape((profile.contact.website || '').replace(/^https?:\/\//, ''))}</text>
</svg>`

await mkdir(path.join(ROOT, 'public/media'), { recursive: true })
const out = path.join(ROOT, 'public/media/og-card.png')
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out)

const meta = await sharp(out).metadata()
console.log(`og-card.png  ${meta.width}x${meta.height}  ${((await sharp(out).toBuffer()).length / 1024).toFixed(0)} KB`)
