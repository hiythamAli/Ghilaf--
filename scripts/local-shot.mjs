import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
let route = process.argv[2] || 'cases'; if (route === 'home') route = ''
const tag = process.argv[3] || route || 'home', mobile = process.argv[4] === 'm'
const p = await b.newPage()
await p.setViewport(mobile ? { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1440, height: 900 })
await p.setRequestInterception(true)
p.on('request', async (req) => {
  let path = new URL(req.url()).pathname
  if (!extname(path)) path = '/index.html'
  try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) }
  catch { req.respond({ status: 404, body: 'nf' }) }
})
await p.goto('http://gh.local/#/' + route, { waitUntil: 'load' })
await new Promise(x => setTimeout(x, 1200))
await p.evaluate((y) => window.scrollTo(0, y), Number(process.env.SC || 0))
await new Promise(x => setTimeout(x, 600))
await p.screenshot({ path: `/tmp/N-${tag}${mobile ? '-m' : '-d'}.png` })
console.log(tag, JSON.stringify(await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, cards: document.querySelectorAll('.cg-card,.patch-card').length, count: (document.querySelector('.cg-count') || {}).textContent }))))
await b.close()
