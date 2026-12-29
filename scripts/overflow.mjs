import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await p.setRequestInterception(true)
p.on('request', async (r) => {
  let path = new URL(r.url()).pathname
  if (!extname(path)) path = '/index.html'
  try { r.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) }
  catch { r.respond({ status: 404, body: 'nf' }) }
})
await p.goto('http://gh.local/#/cases', { waitUntil: 'load' })
await new Promise((r) => setTimeout(r, 1200))
const out = await p.evaluate(() => {
  const bad = []
  const g = (sel) => { const el = document.querySelector(sel); if (!el) return 'MISSING'; const c = getComputedStyle(el); const r = el.getBoundingClientRect(); return { sel, w: Math.round(r.width), h: Math.round(r.height), disp: c.display, height: c.height, of: c.objectFit, flexWrap: c.flexWrap, dir: c.flexDirection, pos: c.position, bg: c.backgroundColor } }
  const diag = ['.cg-hero','.cg-hero-img','.cg-media','.cg-media .casephoto','.cg-media .casephoto img','.cg-top','.cg-vendor','.cg-swatches','.announce'].map(g)
  for (const el of document.querySelectorAll('*')) {
    const r = el.getBoundingClientRect()
    if (r.width > 400 || r.right > 400 || r.left < -2) bad.push({ tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 36), x: Math.round(r.x), w: Math.round(r.width), right: Math.round(r.right) })
  }
  return { diag, iw: innerWidth, sw: document.documentElement.scrollWidth, bad: bad.filter(b=>b.x<0||b.right>395).slice(0, 30) }
})
console.log(JSON.stringify(out, null, 1))
await b.close()
