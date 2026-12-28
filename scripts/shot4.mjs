import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const d = await b.newPage(); await d.setViewport({width:1440,height:1000})
await d.goto('http://localhost:8099/#/p/burgundy',{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,700))
await d.screenshot({path:'/tmp/shots2/p-product.png'})
await b.close()
