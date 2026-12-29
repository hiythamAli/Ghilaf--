import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.goto('https://hiythamali.github.io/Ghilaf--/?v=20ff3ec#/build', { waitUntil: 'networkidle0' })
console.log('JS', await p.evaluate(() => [...document.querySelectorAll('script[src]')].map(s => s.src).join()))
await b.close()
