import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const base = 'https://hiythamali.github.io/Ghilaf--/?v=8d6c337'
console.log('CSS', await (await p.goto(base + '#/build', { waitUntil: 'networkidle0' }), p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).join())))
await new Promise(r => setTimeout(r, 1300))
const click = async (sel, i = 0, wait = 500) => { const els = await p.$$(sel); if (els[i]) { await els[i].click(); await new Promise(r => setTimeout(r, wait)) } }
for (let k = 0; k < 3; k++) {
  await click('.bld2-addbtn', 0, 700)
  await click('.bld2-grid button', k * 3 + 1, 700)
  await click('.sh-add', 0, 700)
}
await p.screenshot({ path: '/downloads/FL-3PATCH.png' })
// select a patch to show rotate handle
await click('.bld2-placed .bld2-chosen', 0, 500)
await p.screenshot({ path: '/downloads/FL-SELECT.png' })
// drag the patch across the case
const it = await p.$('.bld2-it')
if (it) {
  const box = await it.boundingBox()
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.mouse.down()
  await p.mouse.move(box.x + box.width / 2 + 22, box.y + box.height / 2 - 30, { steps: 8 })
  await p.screenshot({ path: '/downloads/FL-DRAG.png' })
  await p.mouse.up()
  await new Promise(r => setTimeout(r, 400))
}
await p.screenshot({ path: '/downloads/FL-DROP.png' })
// pull one off
await click('.bld2-placed .bld2-x', 0, 600)
await p.screenshot({ path: '/downloads/FL-OFF.png' })
// add to bag -> fly
await click('.bld2-round:last-child', 0, 220)
await p.screenshot({ path: '/downloads/FL-FLY.png' })
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: '/downloads/FL-BAGGED.png' })
// cart with items
await p.goto(base + '#/cart', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: '/downloads/FL-CART.png' })
await p.goto(base + '#/patches', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1400))
await p.screenshot({ path: '/downloads/FL-BOARD.png' })
const els = await p.$$('.ps-catmenu'); if (els[0]) { await els[0].click(); await new Promise(r => setTimeout(r, 700)) }
await p.screenshot({ path: '/downloads/FL-COLL.png' })
await b.close()
console.log('done')
