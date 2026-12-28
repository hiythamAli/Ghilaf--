import puppeteer from 'puppeteer-core'
const BASE='https://hiythamali.github.io/Ghilaf--/'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox']})
const d = await b.newPage(); await d.setViewport({width:1440,height:1000})
const shots = [['','pages-home'],['#/collections/f','pages-cases'],['#/collections/shop-patches','pages-patches'],['#/cart','pages-cart']]
for (const [hash,name] of shots) {
  await d.goto(BASE+hash, {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,1800))
  await d.screenshot({path:`/tmp/shots2/${name}.png`})
}
const m = await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true})
await m.goto(BASE, {waitUntil:'networkidle2', timeout:60000}); await new Promise(r=>setTimeout(r,2000))
console.log('mobile innerWidth', await m.evaluate(()=>innerWidth))
await m.screenshot({path:'/tmp/shots2/pages-home-mobile.png'})
await m.goto(BASE+'#/collections/f', {waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1500))
await m.screenshot({path:'/tmp/shots2/pages-cases-mobile.png'})
await b.close()
