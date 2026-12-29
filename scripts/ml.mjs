import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 2000))
const m = await p.evaluate(() => {
  const want = /iPhone Cases|Stand Out|Shop Cases|Patches|Stick your|Shop patches/
  const out = []
  document.querySelectorAll('h1,h2,h3,p,a,button,img,section,div').forEach(el => {
    const t = (el.textContent||'').trim()
    const r = el.getBoundingClientRect()
    if (!r.height || r.width < 30) return
    if (el.tagName === 'IMG' || (want.test(t) && t.length < 40)) {
      const c = getComputedStyle(el)
      out.push({ tag: el.tagName, cls: String(el.className||'').slice(0,22), y: Math.round(r.y+scrollY), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight, wt: c.fontWeight, ls: c.letterSpacing, c: c.color, bg: c.backgroundColor, br: c.borderRadius, pad: c.padding, ta: c.textAlign, src: el.tagName==='IMG' ? (el.currentSrc||el.src||'').slice(-60) : '', txt: t.slice(0,22) })
    }
  })
  return out
})
console.log(JSON.stringify(m))
await b.close()
