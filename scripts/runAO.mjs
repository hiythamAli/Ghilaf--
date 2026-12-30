import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=ao1'
await p.goto(B+'#/build',{waitUntil:'networkidle2'}); await wait(2000)
await p.screenshot({path:'/downloads/AO-build0.png'})
await p.click('.bld2-sh.add'); await wait(1600)
await p.evaluate(()=>{document.querySelectorAll('.board-sticker')[0]?.click()}); await wait(1200)
await p.screenshot({path:'/downloads/AO-preview.png'})
console.log(await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean).slice(-8).join(' / ')))
await b.close()
