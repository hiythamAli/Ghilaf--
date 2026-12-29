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
await new Promise((r) => setTimeout(r, 1000))
const res = await p.evaluate(() => {
  const path = []
  let el = document.querySelector('.footer')||document.body.firstElementChild
  for (let d = 0; d < 14 && el; d++) {
    let found = null
    for (const c of el.children) {
      const prev = c.style.display
      c.style.display = 'none'
      const w = innerWidth
      c.style.display = prev
      if (w === 390) { found = c; break }
    }
    if (!found) break
    path.push({ tag: found.tagName, cls: (found.getAttribute('class') || '').slice(0, 40), id: found.id || '' })
    found.style.display = 'none'
    el = found
    if (innerWidth === 390) break
  }
  return { path, iw: innerWidth }
})
console.log(JSON.stringify(res, null, 1))
await b.close()
