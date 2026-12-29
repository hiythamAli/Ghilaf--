import puppeteer from 'puppeteer-core'
import fs from 'fs'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const base = 'http://localhost:4173/?v=g1'
const go = async (h) => { await p.goto(base + h, { waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 2600)) }
await go('#/')
await p.screenshot({ path: '/downloads/G1-HOME.png' })
// build
await go('#/build')
await p.screenshot({ path: '/downloads/G1-BUILD.png' })
// open colour popover: click the active case tile
const tiles = await p.$$('.bld2-tile')
if (tiles[0]) { await tiles[0].click(); await new Promise(r => setTimeout(r, 500)) }
await p.screenshot({ path: '/downloads/G1-POP.png' })
// pick 2nd swatch
const sw = await p.$$('.bld2-pop button')
if (sw[1]) { await sw[1].click(); await new Promise(r => setTimeout(r, 700)) }
await p.screenshot({ path: '/downloads/G1-TINT.png' })
await b.close()
console.log('done')
