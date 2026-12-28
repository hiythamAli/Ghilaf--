import puppeteer from 'puppeteer-core'

const base = 'http://localhost:8099/'
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message))

const shot = async (n) => { await new Promise(r => setTimeout(r, 500)); await page.screenshot({ path: `/tmp/shots2/${n}.png` }); console.log('shot', n) }
const clickText = async (t) => {
  const ok = await page.evaluate((t) => {
    const els = [...document.querySelectorAll('button, a')]
    const el = els.find((e) => (e.textContent || '').includes(t))
    if (!el) return false
    el.click(); return true
  }, t)
  if (!ok) console.log('NOT FOUND:', t)
  await new Promise(r => setTimeout(r, 400))
}

await page.goto(base + '#/', { waitUntil: 'networkidle0' })
await shot('flow-1-home')

await clickText('أضف باتشات')
await shot('flow-2-sheet')
await page.evaluate(() => {
  const tiles = [...document.querySelectorAll('.patch-tile')]
  ;[0, 6, 4].forEach((i) => tiles[i]?.click())
})
await shot('flow-3-picked')
await clickText('تم — شوف الكفر')
await shot('flow-4-case')

await clickText('أضف للسلة')
await shot('flow-5-added')
await page.goto(base + '#/cart', { waitUntil: 'networkidle0' })
await shot('flow-6-cart')
await clickText('إتمام الطلب')
await new Promise(r => setTimeout(r, 600))
await shot('flow-7-checkout')

// fill checkout
await page.type('.checkout-form input', 'هيثم البنا')
const inputs = await page.$$('.checkout-form input')
if (inputs[1]) await inputs[1].type('0592375722')
const ta = await page.$$('.checkout-form textarea')
if (ta[0]) await ta[0].type('الرمال، شارع الوحدة، جنب مسجد النور')
await shot('flow-8-filled')
await clickText('أكّد الطلب')
await new Promise(r => setTimeout(r, 900))
await shot('flow-9-order')

console.log('URL', page.url())
console.log('ERRORS', JSON.stringify(errors.slice(0, 10), null, 1))
await browser.close()
