import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const pages = ['/', '/collections/all', '/collections/patches']
const d1 = await b.newPage(); await d1.setViewport({width:1440,height:1000})
await d1.goto('https://anzrout.com/', {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,3000))
for (let y=0;y<7000;y+=500){ await d1.evaluate(v=>window.scrollTo(0,v), y); await new Promise(r=>setTimeout(r,180)) }
await d1.evaluate(()=>window.scrollTo(0,0)); await new Promise(r=>setTimeout(r,700))
await d1.screenshot({path:'/tmp/shots2/orig-desktop.png'})
await d1.screenshot({path:'/tmp/shots2/orig-desktop-full.png', fullPage:true})
const d2 = await b.newPage(); await d2.setViewport({width:390,height:844,deviceScaleFactor:2, isMobile:true, hasTouch:true})
await d2.goto('https://anzrout.com/', {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,3000))
for (let y=0;y<7000;y+=400){ await d2.evaluate(v=>window.scrollTo(0,v), y); await new Promise(r=>setTimeout(r,140)) }
await d2.evaluate(()=>window.scrollTo(0,0)); await new Promise(r=>setTimeout(r,600))
await d2.screenshot({path:'/tmp/shots2/orig-mobile.png'})
await d2.screenshot({path:'/tmp/shots2/orig-mobile-full.png', fullPage:true})
console.log('ok')
await b.close()
