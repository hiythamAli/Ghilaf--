import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const d = await b.newPage(); await d.setViewport({ width: 1440, height: 900 })
await d.goto('http://localhost:8099/#/board', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1000))
await d.evaluate(() => {
  const els = [...document.querySelectorAll('.board-sticker')]
  const inView = els.find(e => { const r = e.getBoundingClientRect(); return r.x > 100 && r.y > 100 && r.x < innerWidth - 150 && r.y < innerHeight - 250 })
  ;(inView || els[0]).click()
})
await new Promise(r => setTimeout(r, 500))
await d.screenshot({ path: '/tmp/our-board-tap.png' })
const card = await d.evaluate(() => document.querySelector('.board-card')?.textContent || null)
await d.evaluate(() => document.querySelector('.board-card .btn')?.click())
await new Promise(r => setTimeout(r, 400))
await d.screenshot({ path: '/tmp/our-board-added.png' })
const added = await d.evaluate(() => document.querySelectorAll('.board-sticker.on').length)
console.log(JSON.stringify({ card, added }))
await b.close()
