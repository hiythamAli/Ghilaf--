import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
for (const [h,n] of [['#/','h10'],['#/p/burgundy','p10'],['#/cart','cart10'],['#/search','search10'],['#/build','build10']]) {
  await p.goto('http://localhost:8099/'+h,{waitUntil:'networkidle2'}); await wait(2000)
  await p.screenshot({path:`/downloads/${n}.png`})
}
const t=await p.goto('http://localhost:8099/#/p/burgundy',{waitUntil:'networkidle2'}); await wait(1200)
const title=await p.evaluate(()=>{const e=document.querySelector('h1');return e?e.textContent:'none'})
console.log(JSON.stringify({title})); await b.close()
