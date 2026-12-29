import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'fs'
const pages = [
  ['home', 'https://anzrout.com/'],
  ['cases', 'https://anzrout.com/collections/f'],
  ['patches', 'https://anzrout.com/collections/patches'],
  ['product', 'https://anzrout.com/collections/f/products/iphone-17-phone-case'],
  ['cart', 'https://anzrout.com/cart'],
]
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const out = {}
for (const w of [390, 1440]) {
  for (const [name, url] of pages) {
    const p = await b.newPage()
    await p.setViewport({ width: w, height: 900, isMobile: w < 500, hasTouch: w < 500, deviceScaleFactor: 1 })
    try {
      await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
      await new Promise((r) => setTimeout(r, 1200))
      const data = await p.evaluate(() => {
        const pick = (el) => {
          if (!el) return null
          const cs = getComputedStyle(el), r = el.getBoundingClientRect()
          return { tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing, c: cs.color, bg: cs.backgroundColor, br: cs.borderRadius, pad: cs.padding, gap: cs.gap, disp: cs.display, gtc: cs.gridTemplateColumns, txt: (el.textContent || '').trim().slice(0, 44) }
        }
        const sel = ['header', 'h1', 'h2', '.product-card', 'a[href*="/products/"]', 'button', '.price', 'form input', 'nav', 'footer', 'img']
        const res = {}
        for (const s of sel) { const el = document.querySelector(s); if (el) res[s] = pick(el) }
        res.counts = { products: document.querySelectorAll('a[href*="/products/"]').length, imgs: document.querySelectorAll('img').length }
        res.body = pick(document.body)
        return res
      })
      out[`${name}@${w}`] = data
    } catch (e) { out[`${name}@${w}`] = { error: e.message } }
    await p.close()
  }
}
writeFileSync('/tmp/ref-spec.json', JSON.stringify(out, null, 1))
console.log('done', Object.keys(out).length)
await b.close()
