import puppeteer from 'puppeteer-core'
import { writeFile } from 'fs/promises'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto('https://anzrout.com/collections/f', { waitUntil: 'networkidle2', timeout: 60000 })
await wait(1500)
// scroll through to trigger lazy loads
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)) } window.scrollTo(0, 0) })
await wait(1200)
await p.screenshot({ path: '/tmp/R-cases-full.png', fullPage: true })
const data = await p.evaluate(() => {
  const out = []
  const seen = new Set()
  const pick = (el) => {
    const c = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    return {
      tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 60),
      x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height),
      font: c.fontFamily.slice(0, 30), size: c.fontSize, weight: c.fontWeight, lh: c.lineHeight,
      ls: c.letterSpacing, color: c.color, bg: c.backgroundColor, pad: c.padding, mar: c.margin,
      radius: c.borderRadius, gap: c.gap, display: c.display, align: c.textAlign, tt: c.textTransform,
      text: (el.textContent || '').trim().slice(0, 60),
    }
  }
  for (const sel of ['h1', '.product-item', '.product-item img', '.card__info', '.card__heading', '.price', '.card__heading a', 'product-item', '.collection-hero', '.collection-hero__inner', '.collection-hero__title', '.collection-hero__text-wrapper', '.rte', 'facet-filters-form', '.facets', 'button.facets__heading', 'details', '.product-count', '.collection', '.grid', 'ul.grid', '.grid__item', '.page-width', '.section-header', '.collection-hero__image-container', 'summary', '.facets__summary', '.facets__display', '.sorting']) {
    const els = [...document.querySelectorAll(sel)].slice(0, 4)
    els.forEach((el) => { if (seen.has(el)) return; seen.add(el); out.push({ sel, ...pick(el) }) })
  }
  const tree = (el, d = 0, max = 7) => {
    if (!el || d > max) return []
    const r = el.getBoundingClientRect()
    const c = getComputedStyle(el)
    const rows = [{ d, tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 50), w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y + scrollY), disp: c.display, gtc: c.gridTemplateColumns.slice(0, 40), bg: c.backgroundColor, pad: c.padding, size: c.fontSize, weight: c.fontWeight, color: c.color, txt: el.children.length === 0 ? (el.textContent || '').trim().slice(0, 40) : '' }]
    for (const ch of el.children) rows.push(...tree(ch, d + 1, max))
    return rows
  }
  const main = document.querySelector('main') || document.body
  return { measures: out, tree: tree(main, 0, 6).slice(0, 260) }
})
await writeFile('/tmp/ref-cases.json', JSON.stringify(data, null, 1))
console.log('ok', data.measures.length, data.tree.length)
await b.close()
