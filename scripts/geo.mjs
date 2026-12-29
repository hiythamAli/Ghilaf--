import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.setRequestInterception(true)
p.on('request', async (req) => {
  let path = new URL(req.url()).pathname
  if (!extname(path)) path = '/index.html'
  try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) }
  catch { req.respond({ status: 404, body: 'nf' }) }
})
await p.goto('http://gh.local/#/cases', { waitUntil: 'load' })
await new Promise(x => setTimeout(x, 1400))
const g = await p.evaluate(() => {
  const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), h: Math.round(b.height), w: Math.round(b.width) } }
  return { tile: r('.case-card-visual'), link: r('.case-card-link'), photo: r('.casephoto'), img: r('.casephoto img'), cta: r('.case-cta') }
})
console.log(JSON.stringify(g))
await b.close()
