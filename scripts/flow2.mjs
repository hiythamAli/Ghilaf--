import puppeteer from 'puppeteer-core'
const base = 'http://localhost:8099/'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] })
const errors = []
const page = await browser.newPage()
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message))
await page.setViewport({ width: 1440, height: 900 })
await page.goto(base + '#/', { waitUntil: 'networkidle0' })
const clickText = async (t) => { await page.evaluate((t) => { const el = [...document.querySelectorAll('button,a')].find((e) => (e.textContent || '').includes(t)); el?.click() }, t); await new Promise(r => setTimeout(r, 350)) }
await clickText('أضف باتشات')
for (const i of [0, 6, 3, 8]) {
  await page.evaluate((i) => { const tiles = [...document.querySelectorAll('.patch-tile')]; tiles[i]?.click() }, i)
  await new Promise(r => setTimeout(r, 250))
}
await page.screenshot({ path: '/tmp/shots2/v2-sheet.png' })
await clickText('تم — شوف الكفر')
await new Promise(r => setTimeout(r, 400))
await page.screenshot({ path: '/tmp/shots2/v2-case.png' })
await clickText('شو موبايلك')
await new Promise(r => setTimeout(r, 400))
await page.type('input[aria-label="ابحث عن موبايلك"]', 'a15')
await new Promise(r => setTimeout(r, 400))
await page.screenshot({ path: '/tmp/shots2/v2-picker.png' })
await page.close()
const m = await browser.newPage()
m.on('pageerror', (e) => errors.push('M-PAGEERROR ' + e.message))
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
await m.goto(base + '#/', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 600))
await m.screenshot({ path: '/tmp/shots2/v2-mobile.png' })
await m.screenshot({ path: '/tmp/shots2/v2-mobile-full.png', fullPage: true })
console.log('ERRORS', JSON.stringify(errors))
await browser.close()
