import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const d = await b.newPage(); await d.setViewport({ width: 1440, height: 900 })
await d.goto('http://localhost:8099/#/board', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
await d.screenshot({ path: '/tmp/our-board.png' })
// tap a sticker
const box = await d.evaluate(() => {
  const el = document.querySelector('.board-sticker')
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
})
if (box) { await d.mouse.click(box.x, box.y); await new Promise(r => setTimeout(r, 600)) }
await d.screenshot({ path: '/tmp/our-board-tap.png' })
// open filter
await d.evaluate(() => document.querySelector('.board-filter')?.click())
await new Promise(r => setTimeout(r, 400))
await d.screenshot({ path: '/tmp/our-board-cats.png' })
console.log(JSON.stringify(await d.evaluate(() => ({
  stickers: document.querySelectorAll('.board-sticker').length,
  card: !!document.querySelector('.board-card'),
  cats: document.querySelectorAll('.board-cats button').length,
}))))
await d.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
await d.goto('http://localhost:8099/#/board', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 900))
await d.screenshot({ path: '/tmp/our-board-m.png' })
await b.close()
