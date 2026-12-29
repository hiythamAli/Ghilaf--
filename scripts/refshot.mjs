import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const shot = async (name) => { await wait(900); await p.screenshot({ path: `/tmp/R-${name}.png` }); console.log('shot', name, p.url()) }

await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 })
await shot('home')
try {
  await p.evaluate(() => { const a = [...document.querySelectorAll('a,button')].find((x) => /cases/i.test(x.textContent || '')); if (a) a.click() })
  await wait(1500); await shot('chooser')
  await p.evaluate(() => { const el = [...document.querySelectorAll('a,button,div')].find((x) => /iPhone 1[678]|iPhone Duo/i.test((x.textContent || '').trim()) && x.getBoundingClientRect().height > 200); if (el) el.click() })
  await wait(1800); await shot('stage')
} catch (e) { console.log('nav1', e.message) }
await p.goto('https://anzrout.com/collections/f', { waitUntil: 'networkidle2', timeout: 60000 }); await shot('cases')
await p.goto('https://anzrout.com/collections/patches', { waitUntil: 'networkidle2', timeout: 60000 }); await shot('patches')
try {
  const href = await p.evaluate(() => { const a = [...document.querySelectorAll('a')].find((x) => /collections\/(?!patches)/.test(x.getAttribute('href') || '')); return a ? a.getAttribute('href') : null })
  if (href) { await p.goto('https://anzrout.com' + href, { waitUntil: 'networkidle2', timeout: 60000 }); await shot('cat') }
} catch (e) { console.log('cat', e.message) }
try {
  await p.goto('https://anzrout.com/collections/f', { waitUntil: 'networkidle2', timeout: 60000 })
  const href = await p.evaluate(() => { const a = document.querySelector('a[href*="/products/"]'); return a ? a.getAttribute('href') : null })
  if (href) { await p.goto('https://anzrout.com' + href, { waitUntil: 'networkidle2', timeout: 60000 }); await shot('product') }
} catch (e) { console.log('prod', e.message) }
await p.goto('https://anzrout.com/cart', { waitUntil: 'networkidle2', timeout: 60000 }); await shot('cart')
await p.goto('https://anzrout.com/pages/contact-us', { waitUntil: 'networkidle2', timeout: 60000 }); await shot('contact')
await p.goto('https://anzrout.com/', { waitUntil: 'networkidle2', timeout: 60000 })
try { await p.evaluate(() => { const el = [...document.querySelectorAll('a,button')].find((x) => /menu/i.test(x.textContent || '')); if (el) el.click() }); await wait(1200); await shot('menu') } catch (e) { console.log('menu', e.message) }
await b.close()
