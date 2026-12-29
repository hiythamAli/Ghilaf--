import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const wait = ms => new Promise(r => setTimeout(r, ms))
await p.goto('https://anzrout.com/collections/f/products/iphone-17-phone-case', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1500)
await p.evaluate(() => { const t=[...document.querySelectorAll('button,label,a')].find(x=>/iPhone 17 Pro/.test((x.textContent||'').trim()) && x.getBoundingClientRect().height<90); if(t) t.click() }); await wait(1200)
await p.evaluate(() => { const t=[...document.querySelectorAll('button')].find(x=>/add to cart/i.test(x.textContent||'') && !x.disabled); if(t) t.click() }); await wait(2500)
await p.goto('https://anzrout.com/cart', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1800)
const dump = await p.evaluate(() => {
  const main = document.querySelector('main')
  const out = []
  const walk = (el, d) => {
    if (d > 14) return
    const r = el.getBoundingClientRect(); const c = getComputedStyle(el)
    if (r.width === 0 || r.height === 0 || c.display === 'none' || c.visibility === 'hidden') return
    const tag = el.tagName.toLowerCase()
    if (['svg','path','use','g','img'].includes(tag) || el.children.length === 0 || ['table','tbody','tr','td','th','thead','fieldset','legend','textarea','input','button','select','h1','p','span','label','a','div','summary'].includes(tag)) {
      out.push({ d, tag, cls: (el.className||'').toString().slice(0,50), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight, wt: c.fontWeight, c: c.color, bg: c.backgroundColor, pad: c.padding, mar: c.margin, tt: c.textTransform, ls: c.letterSpacing, bd: c.borderWidth + ' ' + c.borderColor, ta: c.textAlign, br: c.borderRadius, txt: (el.childElementCount ? '' : (el.textContent||'').trim().slice(0,30)) })
    }
    ;[...el.children].forEach(ch => walk(ch, d + 1))
  }
  walk(main, 0)
  return out
})
console.log(JSON.stringify(dump))
await b.close()
