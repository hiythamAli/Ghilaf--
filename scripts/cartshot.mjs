import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const mob = process.argv[2] === 'm'
const p = await b.newPage()
await p.setViewport(mob ? { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1440, height: 900 })
await p.setRequestInterception(true)
p.on('request', async (req) => {
  let path = new URL(req.url()).pathname
  if (!extname(path)) path = '/index.html'
  try { req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) }
  catch { req.respond({ status: 404, body: 'nf' }) }
})
const go = async (hash, name) => {
  await p.goto('http://gh.local/#' + hash, { waitUntil: 'load' }); await new Promise(x => setTimeout(x, 1200))
  await p.screenshot({ path: `/tmp/OUR-${name}${mob ? '-m' : ''}.png` })
}
// add a case + patch through the store, then open cart
await p.goto('http://gh.local/#/cases', { waitUntil: 'load' }); await new Promise(x => setTimeout(x, 1200))
await p.evaluate(() => { const b = document.querySelector('.case-cta'); if (b) b.click() })
await new Promise(x => setTimeout(x, 400))
await p.goto('http://gh.local/#/patches', { waitUntil: 'load' }); await new Promise(x => setTimeout(x, 1000))
await p.evaluate(() => { const b = document.querySelector('.patch-card-buy .btn'); if (b) b.click() })
await new Promise(x => setTimeout(x, 400))
await go('/cart', 'cart')
await go('/checkout', 'checkout')
console.log('ok')
await b.close()
