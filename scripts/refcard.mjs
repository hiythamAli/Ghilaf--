import puppeteer from 'puppeteer-core'
import { writeFile } from 'fs/promises'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto('https://anzrout.com/collections/f', { waitUntil: 'networkidle2', timeout: 60000 })
await wait(1500)
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } window.scrollTo(0, 0) })
await wait(800)
const data = await p.evaluate(() => {
  const pick = (el, extra = {}) => {
    const c = getComputedStyle(el); const r = el.getBoundingClientRect()
    return { tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 50), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), size: c.fontSize, lh: c.lineHeight, weight: c.fontWeight, ls: c.letterSpacing, tt: c.textTransform, color: c.color, bg: c.backgroundColor, pad: c.padding, mar: c.margin, radius: c.borderRadius, disp: c.display, gtc: c.gridTemplateColumns, gap: c.gap, pos: c.position, of: c.objectFit, txt: (el.textContent || '').trim().slice(0, 40), ...extra }
  }
  const out = {}
  const card = document.querySelector('.product-grid > li') || document.querySelector('.product-item')
  const walk = (el, d = 0) => {
    if (!el || d > 6) return []
    const rows = [{ d, ...pick(el) }]
    for (const ch of el.children) rows.push(...walk(ch, d + 1))
    return rows
  }
  out.card = walk(card)
  const mf = document.querySelector('.mobile-facets__wrapper')
  out.mobileFacets = mf ? walk(mf, 0).slice(0, 14) : null
  const svg = mf ? mf.querySelector('svg') : null
  out.facetsIcon = svg ? pick(svg) : null
  const hd = document.querySelector('header.header')
  out.header = hd ? walk(hd, 0).slice(0, 30) : null
  const ab = document.querySelector('.announcement-bar, .announcement-bar-section, .utility-bar')
  out.announce = ab ? walk(ab, 0).slice(0, 12) : null
  out.imgs = [...document.querySelectorAll('.product-grid img')].slice(0, 3).map((i) => pick(i))
  out.heroImg = (() => { const i = document.querySelector('.collection-hero__image img'); return i ? pick(i) : null })()
  out.heroHTML = (document.querySelector('.collection-hero') || {}).outerHTML ? document.querySelector('.collection-hero').outerHTML.slice(0, 2500) : null
  return out
})
await writeFile('/tmp/ref-card.json', JSON.stringify(data, null, 1))
for (const k of ['card', 'mobileFacets', 'header', 'announce']) {
  if (!data[k]) continue
  console.log('==', k)
  for (const r of data[k]) console.log(`${' '.repeat(r.d)}${r.tag}.${r.cls} ${r.x},${r.y} ${r.w}x${r.h} ${r.size}/${r.lh} w${r.weight} tt${r.tt} c${r.color} bg${r.bg} pad${r.pad} mar${r.mar} r${r.radius} ${r.disp} of${r.of} | ${r.txt}`)
}
console.log('== facetsIcon', JSON.stringify(data.facetsIcon))
console.log('== imgs', JSON.stringify(data.imgs))
console.log('== heroImg', JSON.stringify(data.heroImg))
await b.close()
