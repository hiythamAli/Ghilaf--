import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='https://hiythamali.github.io/Ghilaf--/?v=live8'
for (const [h,n] of [['#/','live-home'],['#/collections/f','live-cases'],['#/collections/shop-patches','live-pshop']]) {
  await p.goto(B+h,{waitUntil:'networkidle2'}); await wait(2600)
  await p.screenshot({path:`/downloads/${n}.png`})
}
console.log('live ok'); await b.close()
