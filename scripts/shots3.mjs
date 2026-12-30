import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const jobs=[['/pages/shipping-delivery','V-ship'],['/pages/returns-refunds','V-ret'],['/p/p-1','V-prod'],['/checkout','V-check'],['/patches','V-pshop'],['/build','V-build'],['/pages/faqs','V-faq']]
for (const [r,tag] of jobs) {
  const p=await b.newPage()
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.goto('http://127.0.0.1:8099/?v=v1#'+r,{waitUntil:'networkidle2'}); await wait(1500)
  await p.screenshot({path:`/downloads/${tag}.png`,fullPage:false})
  await p.close()
}
console.log('ok'); await b.close()
