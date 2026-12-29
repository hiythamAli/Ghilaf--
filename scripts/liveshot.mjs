import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const route = process.argv[2] || 'cases', tag = process.argv[3] || route
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 })
await p.goto('https://hiythamali.github.io/Ghilaf--/?v=' + Date.now() + '#/' + route, { waitUntil: 'networkidle2', timeout: 45000 })
await new Promise(x => setTimeout(x, 1500)); await p.evaluate(() => window.scrollTo(0, 520)); await new Promise(x => setTimeout(x, 800))
await p.screenshot({ path: `/tmp/L-${tag}-d.png` })
const m = await b.newPage(); await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await m.goto('https://hiythamali.github.io/Ghilaf--/?v=' + Date.now() + '#/' + route, { waitUntil: 'networkidle2', timeout: 45000 })
await new Promise(x => setTimeout(x, 1500)); await m.evaluate(() => window.scrollTo(0, 360)); await new Promise(x => setTimeout(x, 800))
await m.screenshot({ path: `/tmp/L-${tag}-m.png` })
const btn = await m.$('.filter-toggle'); if (btn) { await btn.click(); await new Promise(x => setTimeout(x, 800)); await m.screenshot({ path: `/tmp/L-${tag}-m-sheet.png` }) }
console.log(tag, JSON.stringify(await p.evaluate(() => ({ count: (document.querySelector('.coll-count') || {}).textContent, cards: document.querySelectorAll('.case-card,.patch-card').length }))))
await b.close()
