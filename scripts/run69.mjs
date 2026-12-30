import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='https://hiythamali.github.io/Ghilaf--/?v=live24'
await p.goto(B+'#/collections/f',{waitUntil:'networkidle2'}); await wait(2000)
await p.click('.cg-bar').catch(()=>{}); await wait(900)
await p.screenshot({path:'/downloads/AC-filter.png'})
await p.goto(B+'#/p/p-1',{waitUntil:'networkidle2'}); await wait(1800)
await p.screenshot({path:'/downloads/AC-patch.png'})
console.log('ok'); await b.close()
