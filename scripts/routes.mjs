import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:1200,height:900})
const routes = ['#/collections/f','#/collections/shop-patches','#/pages/faqs','#/pages/shipping-delivery','#/policies/privacy-policy','#/policies/terms-of-service']
for (const r of routes) {
  await p.goto('http://localhost:8099/'+r, {waitUntil:'networkidle0'}); await new Promise(x=>setTimeout(x,500))
  const h = await p.evaluate(()=>document.querySelector('h1')?.textContent||'(no h1)')
  console.log(r, '->', h)
}
await b.close()
