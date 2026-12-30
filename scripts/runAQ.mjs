import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const B='http://127.0.0.1:8099/?v=aq1'
for (const w of [360,393]) {
  const p=await b.newPage()
  await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
  await p.setViewport({width:w,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.goto(B+'#/',{waitUntil:'networkidle2'}); await wait(1800)
  await p.screenshot({path:`/downloads/AQ-home-${w}.png`})
  await p.goto(B+'#/build',{waitUntil:'networkidle2'}); await wait(2000)
  await p.screenshot({path:`/downloads/AQ-build-${w}.png`})
  await p.close()
}
console.log('ok'); await b.close()
