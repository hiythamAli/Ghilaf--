import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const [route, tag, mob] = [process.argv[2] || '', process.argv[3] || 'full', process.argv[4] === 'm']
const p = await b.newPage()
await p.setViewport(mob ? { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { width: 1440, height: 900 })
await p.setRequestInterception(true)
p.on('request', async (r) => {
  let path = new URL(r.url()).pathname
  if (!extname(path)) path = '/index.html'
  try { r.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: await readFile(join('dist', path)) }) }
  catch { r.respond({ status: 404, body: 'nf' }) }
})
await p.goto('http://gh.local/#' + route, { waitUntil: 'load' })
await new Promise(x => setTimeout(x, 1500))
await p.screenshot({ path: `/tmp/F-${tag}.png`, fullPage: true })
console.log(tag, JSON.stringify(await p.evaluate(() => ({ h: document.body.scrollHeight, sw: document.documentElement.scrollWidth }))))
await b.close()
