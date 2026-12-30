import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='https://hiythamali.github.io/Ghilaf--/?v=live21'
await p.goto(B+'#/collections/shop-patches',{waitUntil:'networkidle2'}); await wait(2000)
await p.screenshot({path:'/downloads/V-pshop.png'})
await p.evaluate(()=>{const b=document.querySelector('.nav-compact button, header button'); b&&b.click()}); await wait(1200)
await p.screenshot({path:'/downloads/V-menu.png'})
console.log(await p.evaluate(()=>document.body.innerText.slice(0,300)))
await b.close()
