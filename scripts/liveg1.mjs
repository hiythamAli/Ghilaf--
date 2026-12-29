import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const base = 'https://hiythamali.github.io/Ghilaf--/?v=c368403'
const r = await p.goto(base + '#/', { waitUntil: 'networkidle0' })
const css = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href))
console.log('CSS', JSON.stringify(css))
await new Promise(r => setTimeout(r, 2600))
await p.screenshot({ path: '/downloads/LIVE-HOME2.png' })
await p.goto(base + '#/build', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 900))
const tiles = await p.$$('.bld2-tile')
if (tiles[0]) { await tiles[0].click(); await new Promise(r => setTimeout(r, 600)) }
await p.screenshot({ path: '/downloads/LIVE-BUILD2.png' })
await b.close()
