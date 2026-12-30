import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
for(const [n,r] of [['cases','cases'],['patches','collections/shop-patches']]){
  const p=await b.newPage()
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.goto(`http://127.0.0.1:8099/?v=at1${n}#/${r}`,{waitUntil:'networkidle2'})
  await new Promise(x=>setTimeout(x,1400))
  await p.screenshot({path:`/downloads/AT-${n}.png`})
  await p.close()
}
await b.close()
