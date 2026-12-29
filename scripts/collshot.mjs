import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' }
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const routes = (process.argv[2] || 'cases').split(',')
const mk = async (w, h, mobile) => {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, isMobile: !!mobile, hasTouch: !!mobile, deviceScaleFactor: mobile ? 2 : 1 })
  await p.setRequestInterception(true)
  p.on('request', async (req) => {
    let path = new URL(req.url()).pathname
    if (!extname(path)) path = '/index.html'
    try { const buf = await readFile(join('dist', path)); req.respond({ status: 200, contentType: types[extname(path)] || 'application/octet-stream', body: buf }) }
    catch { req.respond({ status: 404, body: 'nf' }) }
  })
  return p
}
const desk = await mk(1440, 900), mob = await mk(390, 844, true)
for (const r of routes) {
  await desk.goto('http://ghilaf.local/#/' + r, { waitUntil: 'load' }); await new Promise(x => setTimeout(x, 1200))
  await desk.evaluate(() => window.scrollTo(0, 560)); await new Promise(x => setTimeout(x, 600))
  await desk.screenshot({ path: '/tmp/c2-' + r + '-d.png' })
  console.log(r, JSON.stringify(await desk.evaluate(() => ({ count: (document.querySelector('.coll-count') || {}).textContent, cards: document.querySelectorAll('.case-card,.patch-card').length, facetW: Math.round((document.querySelector('.facets') || { getBoundingClientRect: () => ({ width: 0 }) }).getBoundingClientRect().width) }))))
  await mob.goto('http://ghilaf.local/#/' + r, { waitUntil: 'load' }); await new Promise(x => setTimeout(x, 1200))
  await mob.evaluate(() => window.scrollTo(0, 380)); await new Promise(x => setTimeout(x, 600))
  await mob.screenshot({ path: '/tmp/c2-' + r + '-m.png' })
  const btn = await mob.$('.filter-toggle'); if (btn) { await btn.click(); await new Promise(x => setTimeout(x, 700)); await mob.screenshot({ path: '/tmp/c2-' + r + '-m-sheet.png' }) }
}
await b.close()
