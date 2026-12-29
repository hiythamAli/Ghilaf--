import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
const wait = ms => new Promise(r => setTimeout(r, ms))
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 }); await wait(2500)
// animated + transitioned elements
const anim = await p.evaluate(() => {
  const out = []
  const path = el => { const parts=[]; let e=el; while(e && e!==document.body && parts.length<4){ parts.unshift(e.tagName.toLowerCase()+(e.className?'.'+String(e.className).trim().split(/\s+/).slice(0,2).join('.'):'')); e=e.parentElement } return parts.join('>') }
  document.querySelectorAll('*').forEach(el => {
    const c = getComputedStyle(el)
    if ((c.animationName && c.animationName !== 'none') || (c.transitionDuration && c.transitionDuration !== '0s' && c.transitionDuration !== 'all 0s')) {
      out.push({ p: path(el), an: c.animationName, dur: c.animationDuration, td: c.transitionProperty + ' ' + c.transitionDuration + ' ' + c.transitionTimingFunction, it: c.animationIterationCount, tf: c.transform, op: c.opacity, pos: c.position, top: c.top, txt: (el.textContent||'').trim().slice(0,20) })
    }
  })
  return out.slice(0, 60)
})
console.log('ANIM', JSON.stringify(anim, null, 0))
const kf = await p.evaluate(() => { const o=[]; for (const s of document.styleSheets) { try { for (const r of s.cssRules) { if (r.type === CSSRule.KEYFRAMES_RULE) o.push(r.name + ':' + r.cssText.slice(0, 220)) } } catch {} } return o.slice(0,12) })
console.log('KEYFRAMES', JSON.stringify(kf))
const layout = await p.evaluate(() => {
  const o = []
  document.querySelectorAll('section, header, .shopify-section, main > div, h1, h2, h3, p, a.button, button').forEach(el => {
    const r = el.getBoundingClientRect(); if (!r.height) return
    const c = getComputedStyle(el)
    o.push({ tag: el.tagName, cls: String(el.className||'').slice(0,40), y: Math.round(r.y+scrollY), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight, wt: c.fontWeight, bg: c.backgroundColor, c: c.color, br: c.borderRadius, ta: c.textAlign, pos: c.position, txt: (el.textContent||'').trim().slice(0,34) })
  })
  return o
})
console.log('LAYOUT', JSON.stringify(layout))
console.log('PAGE', JSON.stringify(await p.evaluate(() => ({ sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth }))))
// motion frames: scroll down in steps
let i = 0
for (const y of [0, 200, 400, 600, 800, 1100, 1400, 1700]) {
  await p.evaluate(v => window.scrollTo(0, v), y); await wait(900)
  await p.screenshot({ path: `/tmp/HF-${String(i).padStart(2,'0')}.png` }); i++
}
// hover the blue button
await p.evaluate(() => window.scrollTo(0, 0)); await wait(600)
const btn = await p.evaluateHandle(() => [...document.querySelectorAll('a,button')].find(x => /shop cases/i.test(x.textContent||'')))
try { await btn.hover(); await wait(700); await p.screenshot({ path: '/tmp/HF-hover.png' }) } catch(e) { console.log('hover', e.message) }
// menu
try { await p.evaluate(() => { const t=[...document.querySelectorAll('a,button')].find(x=>/^menu$/i.test((x.textContent||'').trim())); if(t) t.click() }); await wait(1200); await p.screenshot({ path: '/tmp/HF-menu.png' }) } catch(e) { console.log('menu', e.message) }
await b.close()
