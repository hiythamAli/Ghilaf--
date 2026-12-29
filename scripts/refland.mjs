import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
const wait = ms => new Promise(r => setTimeout(r, ms))
const shot = async n => { await p.screenshot({ path: `/tmp/L-${n}.png` }) }
await p.goto('https://anzrout.com/', { waitUntil: 'domcontentloaded', timeout: 60000 })
await shot('00'); await wait(120); await shot('01'); await wait(300); await shot('02'); await wait(1200); await shot('03')
const m = await p.evaluate(() => {
  const out = []
  const pick = (el, label) => { const r = el.getBoundingClientRect(); const c = getComputedStyle(el); out.push({ label, tag: el.tagName, y: Math.round(r.y+scrollY), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight, wt: c.fontWeight, ls: c.letterSpacing, c: c.color, bg: c.backgroundColor, br: c.borderRadius, pad: c.padding, mar: c.margin, op: c.opacity, tr: c.transition, txt: (el.textContent||'').trim().slice(0,30) }) }
  document.body.querySelectorAll('*').forEach(el => { const r = el.getBoundingClientRect(); if (!r.height || r.height < 8) return; if (['H1','H2','H3','P','A','IMG','BUTTON','SECTION'].includes(el.tagName) || (el.children.length===0 && ['DIV','SPAN'].includes(el.tagName))) pick(el, el.tagName + ':' + String(el.className||'').slice(0,18)) })
  return out.slice(0, 45)
})
console.log(JSON.stringify(m))
await p.evaluate(() => window.scrollTo(0, 700)); await wait(900); await shot('04')
await p.evaluate(() => window.scrollTo(0, 1500)); await wait(900); await shot('05')
await p.evaluate(() => window.scrollTo(0, 0)); await wait(500)
try { const h = await p.evaluateHandle(() => [...document.querySelectorAll('a,button')].find(x => /shop cases/i.test(x.textContent||''))); await h.hover(); await wait(800); await shot('06') } catch(e) {}
try { await p.evaluate(() => { const t=[...document.querySelectorAll('a,button')].find(x=>/shop cases/i.test(x.textContent||'')); if(t) t.click() }); await wait(1600); await shot('07') } catch(e) {}
await b.close()
