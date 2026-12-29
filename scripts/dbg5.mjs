import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const base = 'https://hiythamali.github.io/Ghilaf--/?v=cf97ac3'
await p.goto(base + '#/build', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1400))
for (let k = 0; k < 3; k++) {
  const a = await p.$$('.bld2-addbtn'); if (a[0]) await a[0].click(); await new Promise(r => setTimeout(r, 600))
  const g = await p.$$('.bld2-grid button'); if (g[k * 4]) await g[k * 4].click(); await new Promise(r => setTimeout(r, 600))
  const s = await p.$$('.sh-add'); if (s[0]) await s[0].click(); await new Promise(r => setTimeout(r, 800))
}
// drag one patch a little, then rotate handle visible
const it = await p.$('.bld2-it')
if (it) { const bb = await it.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.mouse.move(bb.x + bb.width / 2 + 18, bb.y + bb.height / 2 + 24, { steps: 6 }); await p.mouse.up(); await new Promise(r => setTimeout(r, 500)) }
await p.screenshot({ path: '/downloads/FLOW-4.png' })
// bag
const r = await p.$$('.bld2-round'); if (r[1]) { await r[1].click(); await new Promise(r => setTimeout(r, 200)) }
await p.screenshot({ path: '/downloads/FLOW-FLY.png' })
await new Promise(r => setTimeout(r, 1400))
await p.goto(base + '#/cart', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: '/downloads/FLOW-CART.png', fullPage: false })
await p.goto(base + '#/patches', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1500))
await p.screenshot({ path: '/downloads/FLOW-BOARD.png' })
const cm = await p.$$('.ps-catmenu'); if (cm[0]) { await cm[0].click(); await new Promise(r => setTimeout(r, 800)) }
await p.screenshot({ path: '/downloads/FLOW-COLL.png' })
await b.close()
console.log('done')
