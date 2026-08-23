/**
 * Prepare a source image for the web.
 *
 *   node scripts/optimise-image.mjs <source> <destination> [maxWidth]
 *
 * Phone photos come off a camera at several megabytes, which is fine for an
 * original and unacceptable on a page. This resizes, strips metadata (including
 * any GPS the camera recorded) and writes a reasonably sized file.
 */
import sharp from 'sharp'
import path from 'node:path'
import { mkdir, stat } from 'node:fs/promises'

const [source, destination, widthArg] = process.argv.slice(2)
if (!source || !destination) {
  console.error('usage: node scripts/optimise-image.mjs <source> <destination> [maxWidth]')
  process.exit(1)
}

const maxWidth = Number(widthArg ?? 1800)
await mkdir(path.dirname(destination), { recursive: true })

const image = sharp(source, { failOn: 'none' })
const meta = await image.metadata()

// rotate() applies the EXIF orientation before the tag is stripped, so a photo
// taken sideways does not end up sideways on the page.
let pipeline = image.rotate()
if ((meta.width ?? 0) > maxWidth) pipeline = pipeline.resize({ width: maxWidth })

const ext = path.extname(destination).toLowerCase()
if (ext === '.png') pipeline = pipeline.png({ compressionLevel: 9, palette: true })
else if (ext === '.webp') pipeline = pipeline.webp({ quality: 82 })
else pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true })

await pipeline.toFile(destination)

const before = (await stat(source)).size
const after = (await stat(destination)).size
const out = await sharp(destination).metadata()
console.log(
  `${path.basename(destination)}  ${meta.width}x${meta.height} -> ${out.width}x${out.height}  ` +
  `${(before / 1024 / 1024).toFixed(1)}MB -> ${(after / 1024).toFixed(0)}KB`,
)
