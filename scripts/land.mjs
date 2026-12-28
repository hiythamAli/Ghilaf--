import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const p = await b.newPage(); await p.setViewport({width:1440,height:1000})
await p.goto('http://localhost:8099/#/', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1500))
await p.screenshot({path:'/tmp/shots2/landing.png'})
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2})
await m.goto('http://localhost:8099/#/', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200))
await m.screenshot({path:'/tmp/shots2/landing-mobile.png'})
await b.close()
