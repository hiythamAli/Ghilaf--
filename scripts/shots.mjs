import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const jobs=[[320,568,'s320'],[412,915,'s412'],[768,1024,'s768'],[1280,800,'s1280']]
for (const [w,h,tag] of jobs) {
  const p=await b.newPage()
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:1})
  await p.goto('http://127.0.0.1:8099/?v=au2#/',{waitUntil:'networkidle2'}); await wait(1500)
  await p.screenshot({path:`/downloads/R-${tag}.png`})
  await p.close()
}
console.log('ok'); await b.close()
