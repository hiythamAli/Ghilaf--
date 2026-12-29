import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
await p.goto('https://hiythamali.github.io/Ghilaf--/?v=1a3ae87#/patches', { waitUntil: 'networkidle0' })
console.log('CSS', await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).join()))
await new Promise(r => setTimeout(r, 1400))
await p.screenshot({ path: '/downloads/L-BOARD.png' })
await b.close()
