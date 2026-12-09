import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(here, '..', 'public', 'guides')
const W = 1200
const H = 630
const UTM = 'utm_source=specmob&utm_medium=referral'

const manifest = JSON.parse(await readFile(path.join(here, 'guide-images.json'), 'utf8'))
await mkdir(outDir, { recursive: true })

async function download(photo, attempts = 3) {
  const url = `https://images.unsplash.com/${photo}?ixlib=rb-4.1.0&fm=jpg&q=85&w=2400&fit=max`
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return Buffer.from(await res.arrayBuffer())
    } catch (err) {
      if (i === attempts) throw err
      await new Promise(r => setTimeout(r, 800 * i))
    }
  }
}

const credits = []
let failed = 0

for (const g of manifest) {
  try {
    const src = await download(g.photo)
    const file = `${g.slug}.webp`
    await sharp(src)
      .rotate()
      .resize(W, H, { fit: 'cover', position: sharp.strategy.attention })
      .webp({ quality: 78, effort: 5 })
      .toFile(path.join(outDir, file))
    credits.push({
      slug: g.slug,
      file,
      alt: g.alt,
      width: W,
      height: H,
      photographer: g.photographer,
      photographerUrl: `https://unsplash.com/@${g.username}?${UTM}`,
      sourceUrl: `https://unsplash.com/photos/${g.id}?${UTM}`,
    })
    console.log('ok  ', g.slug)
  } catch (err) {
    failed++
    console.error('fail', g.slug, err.message)
  }
}

await writeFile(path.join(outDir, 'credits.json'), JSON.stringify(credits, null, 2) + '\n')
console.log(`${credits.length}/${manifest.length} written to ${outDir}`)
process.exit(failed ? 1 : 0)
