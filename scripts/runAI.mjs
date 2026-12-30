import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=ai1'
const shot=async(h,name,ms=2000)=>{await p.goto(B+'#'+h,{waitUntil:'networkidle2'});await wait(ms);await p.screenshot({path:'/downloads/'+name+'.png'})}
await shot('/','AI-home')
await shot('/build','AI-build')
// اضغط أول باتش من الرف
await p.click('.bld2-sh').catch(e=>console.log('noshelf',e.message)); await wait(1200)
await p.screenshot({path:'/downloads/AI-build2.png'})
await shot('/board','AI-board')
console.log('ok'); await b.close()
