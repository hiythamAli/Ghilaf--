import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=an1'
await p.goto(B+'#/build',{waitUntil:'networkidle2'}); await wait(2000)
await p.click('.bld2-sh.add'); await wait(1500)
const els=await p.$$('.board-sticker')
for (let i=0;i<4 && i<els.length;i++){ await els[i].click({force:true}); await wait(300) }
await p.screenshot({path:'/downloads/AN-board.png'})
const done=await p.$$('xpath/.//button[contains(., "Done")]').catch(()=>[])
if(done[0]) await done[0].click({force:true})
await wait(2200)
await p.screenshot({path:'/downloads/AN-build.png'})
console.log('ok', els.length); await b.close()
