import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.setRequestInterception(true)
p.on('request', async (r) => {
  const u = new URL(r.url())
  if (u.host !== 'gh.local') return r.abort()
  const f = '/workspace/ghilaf/dist' + (u.pathname === '/' ? '/index.html' : u.pathname)
  try { const body = await readFile(f); r.respond({ status: 200, contentType: types[extname(f)] || 'application/octet-stream', body }) } catch { r.respond({ status: 404, body: '' }) }
})
await p.goto('http://gh.local/#/stage', { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 1200))
const out = await p.evaluate(() => {
  const res = []
  for (const n of document.querySelectorAll('*')) {
    const cs = getComputedStyle(n); const r = n.getBoundingClientRect()
    if ((cs.backgroundImage !== 'none' || (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') || cs.boxShadow !== 'none') && r.width > 150 && r.height > 150) res.push({ tag: n.tagName, cls: String(n.className).slice(0,40), bg: cs.backgroundColor, bgImg: cs.backgroundImage.slice(0,60), shadow: cs.boxShadow.slice(0,50), op: cs.opacity, w: Math.round(r.width), h: Math.round(r.height), t: Math.round(r.top), l: Math.round(r.left) })
  }
  return res
})
console.log(JSON.stringify(out, null, 1))
await b.close()
