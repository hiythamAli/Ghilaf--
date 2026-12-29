import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const route = process.argv[2] || 'cases'
const sels = process.argv.slice(3)
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await p.setRequestInterception(true)
p.on('request', async (req) => {
  let path = new URL(req.url()).pathname
  if (!extname(path)) path = '/index.html'
  try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) }
  catch { req.respond({ status: 404, body: 'nf' }) }
})
await p.goto('http://gh.local/#/' + route, { waitUntil: 'load' })
await new Promise(x => setTimeout(x, 1400))
const out = await p.evaluate((sels) => sels.map((s) => {
  const el = document.querySelector(s)
  if (!el) return { s, missing: true }
  const r = el.getBoundingClientRect()
  const c = getComputedStyle(el)
  return { s, x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight, wt: c.fontWeight, c: c.color, bg: c.backgroundColor, pad: c.padding, mar: c.margin, tt: c.textTransform, ls: c.letterSpacing }
}), sels)
console.log(JSON.stringify(out, null, 1))
await b.close()
