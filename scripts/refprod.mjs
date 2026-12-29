import puppeteer from 'puppeteer-core'
import { writeFile } from 'fs/promises'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto('https://anzrout.com/collections/f/products/iphone-17-phone-case', { waitUntil: 'networkidle2', timeout: 60000 })
await wait(2000)
await p.evaluate(async () => { for (let y = 0; y < 4000; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } window.scrollTo(0, 0) })
await wait(1000)
await p.screenshot({ path: '/tmp/R-prod-full.png', fullPage: true })
const d = await p.evaluate(() => {
  const pick = (el) => { const c = getComputedStyle(el); const r = el.getBoundingClientRect(); return { tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 46), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), size: c.fontSize, lh: c.lineHeight, weight: c.fontWeight, ls: c.letterSpacing, tt: c.textTransform, color: c.color, bg: c.backgroundColor, pad: c.padding, mar: c.margin, radius: c.borderRadius, disp: c.display, border: c.border, gap: c.gap, txt: (el.textContent || '').trim().slice(0, 40) } }
  const out = {}
  const sels = ['h1', '.product__title', '.price', '.product__price', '.product-form', '.product-form__input', 'variant-selects', 'fieldset', '.product-form__input legend', '.product__media-wrapper', '.product__media', '.product__media img', '.product__info-wrapper', '.breadcrumb', '.product__tax', '.rating', '.product__accordion', '.product__description', '.product-form__submit', 'select']
  out.rows = []
  for (const s of sels) for (const el of [...document.querySelectorAll(s)].slice(0, 3)) out.rows.push({ s, ...pick(el) })
  const tree = (el, d2 = 0, max = 5) => { if (!el || d2 > max) return []; const r = el.getBoundingClientRect(); const c = getComputedStyle(el); const rows = [{ d2, tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y + scrollY), disp: c.display, gtc: c.gridTemplateColumns.slice(0, 30), bg: c.backgroundColor, size: c.fontSize, color: c.color, txt: el.children.length === 0 ? (el.textContent || '').trim().slice(0, 30) : '' }]; for (const ch of el.children) rows.push(...tree(ch, d2 + 1, max)); return rows }
  const main = document.querySelector('main') || document.body
  out.tree = tree(main, 0, 5).slice(0, 200)
  return out
})
await writeFile('/tmp/ref-prod.json', JSON.stringify(d, null, 1))
console.log('rows', d.rows.length, 'tree', d.tree.length)
await b.close()
