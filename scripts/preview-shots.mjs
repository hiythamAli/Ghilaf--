import puppeteer from 'puppeteer-core'
const url = process.argv[2]
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']})
const d = await b.newPage(); await d.setViewport({width:1440,height:1000})
await d.goto(url, {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1800))
await d.screenshot({path:'/tmp/shots2/live-hero.png'})
await d.screenshot({path:'/tmp/shots2/live-full.png', fullPage:true})
await d.goto(url.split('#')[0]+'#/shop', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200))
await d.screenshot({path:'/tmp/shots2/live-shop.png'})
// builder: add a few patches
await d.goto(url.split('#')[0]+'#/builder', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200))
await d.evaluate(()=>{ const btns=[...document.querySelectorAll('button')].filter(b=>/أضف|اضف|patch|باتش/i.test(b.textContent)); btns.slice(0,4).forEach((b,i)=>setTimeout(()=>b.click(), i*120)) })
await new Promise(r=>setTimeout(r,1800))
await d.screenshot({path:'/tmp/shots2/live-builder.png'})
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2})
await m.goto(url, {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1500))
await m.screenshot({path:'/tmp/shots2/live-mobile.png'})
await b.close()
