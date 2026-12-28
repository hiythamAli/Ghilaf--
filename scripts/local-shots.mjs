import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const d = await b.newPage(); await d.setViewport({width:1440,height:1000})
for (const [h,n] of [['#/','l-home'],['#/collections/f','l-cases'],['#/collections/shop-patches','l-patches']]) {
  await d.goto('http://localhost:8099/'+h, {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1200))
  await d.screenshot({path:`/tmp/shots2/${n}.png`})
}
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2})
await m.goto('http://localhost:8099/#/', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1000))
await m.screenshot({path:'/tmp/shots2/l-home-mobile.png'})
await b.close()
