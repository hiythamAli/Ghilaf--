import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=aj1'
await p.goto(B+'#/build',{waitUntil:'networkidle2'}); await wait(2200)
await p.screenshot({path:'/downloads/AJ-build0.png'})
await p.goto(B+'#/board',{waitUntil:'networkidle2'}); await wait(1800)
await p.evaluate(()=>{const el=document.querySelectorAll('.bd-it,button');})
await p.screenshot({path:'/downloads/AJ-board.png'})
console.log(await p.evaluate(()=>document.querySelectorAll('.bld2-fab,.bld2-plus,[class*=fab]').length))
await b.close()
