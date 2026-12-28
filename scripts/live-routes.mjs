import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:1440,height:1000})
const errs = []
p.on('pageerror', e=>errs.push(String(e).slice(0,120)))
await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,2500))
const frame = p.frames().find(f=>f.url().includes('instinctusercontent'))
if (!frame) { console.log('no inner frame'); process.exit(0) }
const routes = ['#/collections/f','#/collections/shop-patches','#/cart','#/pages/faqs','#/p/p1']
for (const r of routes) {
  await frame.evaluate(u=>{ location.hash = u }, r)
  await new Promise(x=>setTimeout(x,900))
  const h = await frame.evaluate(()=>document.querySelector('h1')?.textContent || document.querySelector('h2')?.textContent || '(none)')
  console.log(r, '->', h)
}
console.log('errors', JSON.stringify(errs.slice(0,4)))
await b.close()
