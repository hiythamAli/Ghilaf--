import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']})
const p = await b.newPage(); await p.setViewport({width:1440,height:1000})
await p.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,2500))
// scroll to trigger reveals
for (let y=0;y<3000;y+=500){ await p.evaluate(v=>window.scrollTo(0,v), y); await new Promise(r=>setTimeout(r,250)) }
await p.evaluate(()=>window.scrollTo(0,0)); await new Promise(r=>setTimeout(r,600))
await p.screenshot({path:'/tmp/shots2/pub-hero.png'})
await p.screenshot({path:'/tmp/shots2/pub-full.png', fullPage:true})
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2})
await m.goto('https://files.instinct.com/u3hkqv72zda2', {waitUntil:'networkidle2', timeout:60000})
await new Promise(r=>setTimeout(r,2500))
await m.screenshot({path:'/tmp/shots2/pub-mobile.png'})
await b.close()
