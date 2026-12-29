import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
for (const w of [390, 1440]) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: 900, isMobile: w < 500, hasTouch: w < 500, deviceScaleFactor: 1 })
  await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 })
  await new Promise((r) => setTimeout(r, 1200))
  const out = await p.evaluate(() => {
    const pick = (el) => {
      if (!el) return null
      const cs = getComputedStyle(el), r = el.getBoundingClientRect()
      return { tag: el.tagName, cls: (el.className || '').toString().slice(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), ff: cs.fontFamily.split(',')[0], fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing, color: cs.color, bg: cs.backgroundColor, br: cs.borderRadius, pad: cs.padding, m: cs.margin }
    }
    const q = (s) => document.querySelector(s)
    const heads = [...document.querySelectorAll('h1,h2,h3')].slice(0, 4).map(pick)
    const btns = [...document.querySelectorAll('a,button')].filter((x) => /shop/i.test(x.textContent || '')).slice(0, 3).map(pick)
    const imgs = [...document.querySelectorAll('img')].slice(0, 4).map(pick)
    const header = pick(q('header'))
    const body = pick(document.body)
    return { w: innerWidth, header, body, heads, btns, imgs, firstSection: pick(q('main > *')) }
  })
  console.log(w, JSON.stringify(out, null, 1))
  await p.close()
}
await b.close()
