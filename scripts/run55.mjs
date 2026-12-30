import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='https://hiythamali.github.io/Ghilaf--/?v=live12'
const out={}
for (const [h,n] of [['#/','O-home'],['#/cart','O-cart'],['#/collections/f','O-cases']]) {
  await p.goto(B+h,{waitUntil:'networkidle2'}); await wait(2200); await p.screenshot({path:`/downloads/${n}.png`})
}
for (const q of ['patch','coffee']) {
  await p.goto(B+'#/search',{waitUntil:'networkidle2'}); await wait(1500)
  await p.click('.srch-form input').catch(()=>{})
  await p.type('.srch-form input',q,{delay:50}); await wait(1200)
  await p.screenshot({path:`/downloads/O-search-${q}.png`})
  out[q]=await p.evaluate(()=>document.querySelectorAll('.srch-grid .cg-card').length)
}
console.log(JSON.stringify(out)); await b.close()
