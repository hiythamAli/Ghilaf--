import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const d = await b.newPage(); await d.setViewport({width:1440,height:1000})
for (const [h,n] of [['#/collections/shop-patches','p-patches'],['#/collections/f','p-cases'],['#/p/burgundy','p-product']]) {
  await d.goto('http://localhost:8099/'+h, {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900))
  await d.screenshot({path:`/tmp/shots2/${n}.png`, fullPage:n!=='p-cases'})
}
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2})
for (const [h,n] of [['#/collections/shop-patches','p-patches-m'],['#/collections/f','p-cases-m'],['#/p/burgundy','p-product-m']]) {
  await m.goto('http://localhost:8099/'+h, {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,900))
  await m.screenshot({path:`/tmp/shots2/${n}.png`, fullPage:n!=='p-cases-m'})
}
await b.close()
