import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'fs'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise((r) => setTimeout(r, 1500))
const dump = await p.evaluate(() => {
  const lines = []
  const walk = (el, depth) => {
    if (depth > 7) return
    const cs = getComputedStyle(el), r = el.getBoundingClientRect()
    const txt = (el.children.length === 0 ? (el.textContent || '').trim().slice(0, 40) : '')
    lines.push({
      d: depth, tag: el.tagName, cls: (el.getAttribute('class') || '').slice(0, 46),
      x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
      fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing, ff: cs.fontFamily.split(',')[0],
      c: cs.color, bg: cs.backgroundColor, br: cs.borderRadius, pad: cs.padding, mar: cs.margin, gap: cs.gap,
      disp: cs.display, ff2: cs.fontStyle, txt,
    })
    for (const ch of el.children) walk(ch, depth + 1)
  }
  walk(document.body, 0)
  return lines
})
writeFileSync('/tmp/ref-home-dom.json', JSON.stringify(dump, null, 1))
console.log('rows', dump.length)
console.log(dump.slice(0, 60).map((l) => `${'  '.repeat(l.d)}${l.tag}.${l.cls} [${l.x},${l.y} ${l.w}x${l.h}] fs=${l.fs}/${l.fw} lh=${l.lh} bg=${l.bg} br=${l.br} pad=${l.pad} ${l.txt ? '«' + l.txt + '»' : ''}`).join('\n'))
await b.close()
