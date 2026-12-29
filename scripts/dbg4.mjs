import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
await p.goto('https://hiythamali.github.io/Ghilaf--/?v=cf97ac3#/build', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1400))
for (let k = 0; k < 3; k++) {
  const a = await p.$$('.bld2-addbtn'); if (a[0]) await a[0].click(); await new Promise(r => setTimeout(r, 600))
  const g = await p.$$('.bld2-grid button'); if (g[k * 4]) await g[k * 4].click(); await new Promise(r => setTimeout(r, 600))
  const s = await p.$$('.sh-add'); if (s[0]) await s[0].click(); await new Promise(r => setTimeout(r, 900))
}
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: '/downloads/FLOW-3.png' })
console.log(await p.evaluate(() => [...document.querySelectorAll('.bld2-it')].map(e => e.style.left + '/' + e.style.top + '/' + getComputedStyle(e).opacity).join(' | ')))
await b.close()
