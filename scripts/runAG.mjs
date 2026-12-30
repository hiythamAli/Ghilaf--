import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=ag1'
const shot=async(hash,name,ms=1800)=>{await p.goto(B+'#'+hash,{waitUntil:'networkidle2'});await wait(ms);await p.screenshot({path:'/downloads/'+name+'.png'})}
await shot('/','AG-home')
await shot('/collections/cases','AG-cases')
await shot('/p/p-1','AG-patch')
await shot('/collections/f','AG-filter',1600)
await p.click('.cg-bar').catch(()=>{}); await wait(900); await p.screenshot({path:'/downloads/AG-filteropen.png'})
console.log('ok'); await b.close()
