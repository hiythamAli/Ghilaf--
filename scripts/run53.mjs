import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='https://hiythamali.github.io/Ghilaf--/?v=live10'
for (const [h,n] of [['#/','M-home'],['#/cart','M-cart'],['#/collections/f','M-cases']]) {
  await p.goto(B+h,{waitUntil:'networkidle2'}); await wait(2400)
  await p.screenshot({path:`/downloads/${n}.png`})
}
await p.goto(B+'#/search',{waitUntil:'networkidle2'}); await wait(1800)
await p.click('.srch-form input').catch(()=>{})
await p.type('.srch-form input','patch',{delay:60})
await wait(1200)
await p.screenshot({path:'/downloads/M-search.png'})
const n=await p.evaluate(()=>document.querySelectorAll('.srch-grid .cg-card').length)
console.log(JSON.stringify({results:n})); await b.close()
