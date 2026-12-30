import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const jobs=[[768,1024,'t768','/'],[1280,800,'t1280','/'],[360,530,'t360b','/build'],[360,530,'t360h','/']]
for (const [w,h,tag,r] of jobs) {
  const p=await b.newPage()
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:1})
  await p.goto('http://127.0.0.1:8099/?v=au3#'+r,{waitUntil:'networkidle2'}); await wait(1600)
  await p.screenshot({path:`/downloads/T-${tag}.png`})
  await p.close()
}
console.log('ok'); await b.close()
