import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const jobs=[[768,1024,'L768','/'],[360,530,'L360b','/build'],[360,530,'L360h','/']]
for (const [w,h,tag,r] of jobs) {
  const p=await b.newPage()
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600,deviceScaleFactor:2})
  await p.goto('https://hiythamali.github.io/Ghilaf--/?v=lv9#'+r,{waitUntil:'networkidle2'}); await wait(1800)
  await p.screenshot({path:`/downloads/${tag}.png`})
  await p.close()
}
console.log('ok'); await b.close()
