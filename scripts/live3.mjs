import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const jobs=[['/','W-home'],['/pages/shipping-delivery','W-ship'],['/p/p-1','W-prod'],['/pages/faqs','W-faq']]
for (const [r,tag] of jobs) {
  const p=await b.newPage()
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.goto('https://hiythamali.github.io/Ghilaf--/?v=lv12#'+r,{waitUntil:'networkidle2'}); await wait(1800)
  await p.screenshot({path:`/downloads/${tag}.png`})
  await p.close()
}
console.log('ok'); await b.close()
