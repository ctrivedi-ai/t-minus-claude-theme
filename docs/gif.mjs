// Builds docs/palettes/<palette>.gif: a liftoff loop per palette, from the real sceneSvg output.
// A second on the pad, then the flight scene's climb with the stars streaming past. Frames come from a headless
// Edge or Chrome (Playwright), served over localhost, with every CSS animation seeked to the frame's time.
// Usage, from a folder with playwright-core, gifenc, pngjs and tsx installed (none are the mod's dependencies):
//   npx tsx <plugin dir>/docs/gif.mjs <plugin dir> [msedge|chrome]
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = process.argv[2]
const channel = process.argv[3] ?? 'msedge'
const require = createRequire(join(process.cwd(), 'deps.js'))
const { chromium } = require('playwright-core')
const { GIFEncoder, quantize, applyPalette } = require('gifenc')
const { PNG } = require('pngjs')
const { sceneSvg } = await import(pathToFileURL(join(dir, 'hooks/scene.ts')).href)
const { PALETTES } = await import(pathToFileURL(join(dir, 'hooks/palettes.ts')).href)

const W = 600, H = 375, FPS = 10, PAD = 1, FLIGHT = 7 // seconds; the ground has gone by 7 s (t-away)

let svg = ''
const server = createServer((_, res) => {
  res.writeHead(200, { 'content-type': 'text/html' })
  res.end(`<!doctype html><style>html,body{margin:0;overflow:hidden}svg{display:block;width:${W}px;height:${H}px}</style>${svg}`)
})
await new Promise(ok => server.listen(0, '127.0.0.1', ok))
const url = `http://127.0.0.1:${server.address().port}/`

const browser = await chromium.launch({ channel })
// Dark, as sceneSvg gives Night Launch a Stainless Day half; Day passes DAY as its ink, so it needs no light mode.
const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: 'dark' })

async function frames(scene, seconds) {
  svg = scene
  await page.goto(url)
  const out = []
  for (let i = 0; i < seconds * FPS; i++) {
    await page.evaluate(ms => document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms }), (i * 1000) / FPS)
    out.push(PNG.sync.read(await page.screenshot()).data)
  }
  return out
}

// A 4×4 ordered dither, fixed per pixel so still areas stay still: without it the dark sky gradients band.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
function dither(rgba) {
  const out = Uint8ClampedArray.from(rgba)
  for (let i = 0; i < out.length; i += 4) {
    const px = i / 4, d = BAYER[((Math.floor(px / W) % 4) * 4) + (px % W % 4)] - 7.5
    out[i] += d; out[i + 1] += d / 2; out[i + 2] += d
  }
  return out
}

for (const [id, p] of Object.entries(PALETTES)) {
  if (id === 'auto') continue
  const ink = id === 'day' ? p.light : p.ink
  const all = [...(await frames(sceneSvg('pad', ink, undefined), PAD)), ...(await frames(sceneSvg('flight', ink, undefined), FLIGHT))]
  // One palette for the whole loop, from a pad, a mid-climb and a last frame, so colors don't shimmer between frames.
  const sample = [all[0], all[Math.floor(all.length / 2)], all.at(-1)]
  const sampled = new Uint8Array(sample.reduce((n, f) => n + f.length, 0))
  sample.reduce((at, f) => (sampled.set(f, at), at + f.length), 0)
  const palette = quantize(sampled, 256)
  const gif = GIFEncoder()
  for (const f of all) gif.writeFrame(applyPalette(dither(f), palette), W, H, { palette, delay: 1000 / FPS })
  gif.finish()
  writeFileSync(join(dir, `docs/palettes/${id}.gif`), gif.bytes())
  console.log(`${id}.gif ${(gif.bytes().length / 1024).toFixed(0)} KB`)
}

await browser.close()
server.close()
