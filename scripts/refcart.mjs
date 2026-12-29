import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const wait = ms => new Promise(r => setTimeout(r, ms))
const geo = sel => p.evaluate(s => [...document.querySelectorAll(s)].slice(0,6).map(el => { const r = el.getBoundingClientRect(); const c = getComputedStyle(el); return { s, tag: el.tagName, cls: (el.className||'').toString().slice(0,60), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight, wt: c.fontWeight, c: c.color, bg: c.backgroundColor, pad: c.padding, mar: c.margin, tt: c.textTransform, ls: c.letterSpacing, bd: c.border, txt: (el.textContent||'').trim().slice(0,40) } }), sel)

await p.goto('https://anzrout.com/cart', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1500)
console.log('EMPTY', JSON.stringify(await geo('main, main h1, main a, main button, footer, footer summary, footer details, .cart__empty, .cart-empty, h1, section')))
console.log('PAGE', JSON.stringify(await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }))))
await p.screenshot({ path: '/tmp/R-cart-full.png', fullPage: true })
// add an item
try {
  await p.goto('https://anzrout.com/collections/f', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1200)
  const href = await p.evaluate(() => { const a = document.querySelector('a[href*="/products/"]'); return a ? a.getAttribute('href') : null })
  console.log('PRODUCT', href)
  if (href) {
    await p.goto('https://anzrout.com' + href, { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1500)
    // pick a model chip
    const clicked = await p.evaluate(() => {
      const btns = [...document.querySelectorAll('button,label,a')].filter(x => x.getBoundingClientRect().height > 20 && x.getBoundingClientRect().height < 90)
      const t = btns.find(x => /iPhone 1[678]/.test((x.textContent||'').trim()))
      if (t) { t.click(); return (t.textContent||'').trim().slice(0,30) } return null
    })
    console.log('CHIP', clicked); await wait(1200)
    const added = await p.evaluate(() => {
      const btns = [...document.querySelectorAll('button')].filter(x => /add to cart|أضف|add/i.test(x.textContent||''))
      const t = btns.find(x => !x.disabled) || btns[0]
      if (t) { t.click(); return (t.textContent||'').trim().slice(0,30) + (t.disabled?' (disabled)':'') } return null
    })
    console.log('ADD', added); await wait(2500)
    await p.goto('https://anzrout.com/cart', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(1800)
    console.log('FILLED', JSON.stringify(await geo('main, table, tbody tr, .cart-item, td, footer, main h1, main a')))
    console.log('PAGE2', JSON.stringify(await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }))))
    await p.screenshot({ path: '/tmp/R-cart-item-full.png', fullPage: true })
    await p.screenshot({ path: '/tmp/R-cart-item.png' })
  }
} catch (e) { console.log('ERR', e.message) }
await b.close()
