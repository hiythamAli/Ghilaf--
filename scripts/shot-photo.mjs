import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']})
const p = await b.newPage(); await p.setViewport({width:1440,height:1000,deviceScaleFactor:1})
await p.goto('http://localhost:8099/#/', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200))
await p.screenshot({path:'/tmp/shots2/hero-photo.png'})
// add 3 patches in builder then shot
await p.evaluate(()=>{ const add=[...document.querySelectorAll('[data-add-patch]')]; })
await p.goto('http://localhost:8099/#/shop', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1000))
await p.screenshot({path:'/tmp/shots2/shop-photo.png', fullPage:true})
await b.close()
