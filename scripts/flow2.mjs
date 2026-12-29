import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 871, deviceScaleFactor: 2 })
const base = 'http://localhost:4173/?v=f2'
await p.goto(base + '#/patches', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1400))
await p.evaluate(() => { const els = [...document.querySelectorAll('.ps-pin')]; const v = els.find((e) => { const r = e.getBoundingClientRect(); return r.top > 200 && r.bottom < 800 && r.left > 0 && r.right < 390 }); (v || els[0]).click() }); await new Promise(r => setTimeout(r, 900))
await p.screenshot({ path: '/downloads/F2-DETAIL.png' })
const add = await p.$$('.sh-add'); if (add[0]) { await add[0].click(); await new Promise(r => setTimeout(r, 600)) }
const plus = await p.$$('.sh-step button'); if (plus[1]) { await plus[1].click(); await new Promise(r => setTimeout(r, 300)); await plus[1].click(); await new Promise(r => setTimeout(r, 500)) }
await p.screenshot({ path: '/downloads/F2-STEP.png' })
await p.goto(base + '#/build', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: '/downloads/F2-BUILD.png' })
const st = await p.$$('.bld2-stack'); if (st[0]) { await st[0].click(); await new Promise(r => setTimeout(r, 700)) }
await p.screenshot({ path: '/downloads/F2-PLACED.png' })
const bag = await p.$$('.bld2-round'); if (bag[1]) { await bag[1].click(); await new Promise(r => setTimeout(r, 900)) }
await p.screenshot({ path: '/downloads/F2-TOAST.png' })
await b.close()
console.log('ok')
