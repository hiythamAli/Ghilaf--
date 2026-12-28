import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const d = await b.newPage(); await d.setViewport({width:1440,height:1000})
async function shot(url, name, scroll=false){
  await d.goto(url, {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,2500))
  if (scroll) for (let y=0;y<4000;y+=500){ await d.evaluate(v=>window.scrollTo(0,v),y); await new Promise(r=>setTimeout(r,150)) }
  await d.evaluate(()=>window.scrollTo(0,0)); await new Promise(r=>setTimeout(r,400))
  await d.screenshot({path:`/tmp/shots2/${name}.png`})
  console.log(name, d.url())
}
await shot('https://anzrout.com/collections/f','orig-cases', true)
await shot('https://anzrout.com/collections/shop-patches','orig-patches', true)
await shot('https://anzrout.com/cart','orig-cart')
await d.goto('https://anzrout.com/collections/f', {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,2000))
const href = await d.evaluate(()=>{ const a=[...document.querySelectorAll('a')].map(x=>x.getAttribute('href')||'').find(h=>h.includes('/products/')); return a||null })
console.log('product href', href)
if (href) await shot('https://anzrout.com'+href,'orig-product', true)
await b.close()
