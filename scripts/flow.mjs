import puppeteer from 'puppeteer-core'
const live = process.argv[2] === 'live'
const base = live ? 'https://hiythamali.github.io/Ghilaf--/?v=' + process.argv[3] : 'http://localhost:4173/?v=flow'
const tag = live ? 'L' : 'F'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const go = async (h, ms = 1200) => { await p.goto(base + h, { waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, ms)) }
const shot = async (n) => { await p.screenshot({ path: `/downloads/${tag}-${n}.png` }); console.log(n) }
await go('#/build')
await shot('BUILD')
const nl = await p.$$('.nav-link')
if (nl[0]) { await nl[0].click(); await new Promise(r => setTimeout(r, 600)) }
await shot('WHICH')
const wx = await p.$$('.which-x')
if (wx[0]) { await wx[0].click(); await new Promise(r => setTimeout(r, 400)) }
const rnd = await p.$$('.bld2-round')
if (rnd[0]) { await rnd[0].click(); await new Promise(r => setTimeout(r, 600)) }
await shot('VIEWER')
await go('#/patches')
const pin = await p.$$('.ps-pin')
if (pin[2]) { await pin[2].click(); await new Promise(r => setTimeout(r, 700)) }
await shot('DETAIL')
await go('#/models')
await shot('MODELS')
await go('#/cart')
await shot('CART')
await b.close()
