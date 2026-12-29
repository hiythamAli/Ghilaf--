import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const base = 'https://hiythamali.github.io/Ghilaf--/?v=10c185e'
await p.goto(base + '#/build', { waitUntil: 'networkidle0' })
console.log('CSS', await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).join()))
await new Promise(r => setTimeout(r, 1300))
await p.screenshot({ path: '/downloads/LIVE-BUILD3.png' })
await p.goto(base + '#/patches', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1300))
await p.screenshot({ path: '/downloads/LIVE-PATCH3.png' })
await b.close()
