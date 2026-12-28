import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const d = await b.newPage(); await d.setViewport({ width: 1440, height: 900 })
await d.goto('https://anzrout.com/#iphone-16', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 3500))
const texts = await d.evaluate(() => [...document.querySelectorAll('#pick button')].map(e => e.textContent.trim()))
console.log('pick buttons', JSON.stringify(texts))
const ok = await d.evaluate(() => {
  const bt = [...document.querySelectorAll('#pick button')].find(e => /^iPhone 16 Pro/.test(e.textContent.trim()) && !/Max/.test(e.textContent.trim()))
  if (!bt) return null
  bt.click()
  return bt.textContent.trim()
})
console.log('clicked', ok)
await new Promise(r => setTimeout(r, 4000))
await d.screenshot({ path: '/tmp/stg-stage.png' })
console.log('CLS', await d.evaluate(() => document.body.className))
const geo = await d.evaluate(() => {
  const g = id => {
    const e = document.getElementById(id)
    if (!e) return null
    const r = e.getBoundingClientRect(); const c = getComputedStyle(e)
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), op: c.opacity, vis: c.visibility, fs: c.fontSize, txt: (e.textContent || '').trim().slice(0, 60) }
  }
  const out = {}
  for (const id of ['title', 'panel', 'ptext', 'obig', 'ctitle', 'addp', 'ototal', 'oname', 'plus', 'counter', 'tiles', 'back', 'holder', 'stage']) out[id] = g(id)
  return out
})
console.log('GEO', JSON.stringify(geo))
await d.evaluate(() => { const n = document.getElementById('next'); if (n) n.click() })
await new Promise(r => setTimeout(r, 1800))
await d.screenshot({ path: '/tmp/stg-next.png' })
await d.evaluate(() => { const a = document.getElementById('addp'); if (a) a.click() })
await new Promise(r => setTimeout(r, 1800))
await d.screenshot({ path: '/tmp/stg-addp.png' })
await b.close()
