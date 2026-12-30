import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const base='https://hiythamali.github.io/Ghilaf--/?v='+Date.now()
for(const [n,r] of [['cases','cases'],['patches','collections/shop-patches'],['about','pages/about-us-1'],['cart','cart']]){
  const p=await b.newPage()
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.goto(base+'#/'+r,{waitUntil:'networkidle2'})
  await new Promise(x=>setTimeout(x,1600))
  await p.screenshot({path:`/downloads/AU-${n}.png`})
  await p.close()
}
await b.close()
