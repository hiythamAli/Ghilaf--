import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const d=await b.newPage(); await d.setViewport({width:1440,height:900})
const wait=(ms)=>new Promise(r=>setTimeout(r,ms))
for (const [h,n] of [['#/','n-home'],['#/models','n-models']]) {
  await d.goto('http://localhost:8099/'+h,{waitUntil:'networkidle0'}); await wait(900); await d.screenshot({path:`/tmp/shots2/${n}.png`})
}
await d.goto('http://localhost:8099/#/',{waitUntil:'networkidle0'}); await wait(600)
await d.evaluate(()=>{const b=[...document.querySelectorAll('.navhome-links button')].find(x=>/القائمة|Menu/.test(x.textContent||'')); b&&b.click()}); await wait(700)
await d.screenshot({path:'/tmp/shots2/n-menu.png'})
const m=await b.newPage(); await m.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
for (const [h,n] of [['#/','n-home-m'],['#/models','n-models-m']]) {
  await m.goto('http://localhost:8099/'+h,{waitUntil:'networkidle0'}); await wait(800); await m.screenshot({path:`/tmp/shots2/${n}.png`})
}
await b.close()
