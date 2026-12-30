import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const routes=[['cases','#/cases'],['search','#/search'],['cart','#/cart'],['checkout','#/checkout'],['board','#/board'],['patchshop','#/collections/shop-patches']]
for (const [name,r] of routes){
  const p=await b.newPage()
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.goto('http://127.0.0.1:8099/?v=as1'+r,{waitUntil:'networkidle2'})
  await new Promise(r=>setTimeout(r,1500))
  await p.screenshot({path:`/downloads/AS-${name}.png`})
  const h=await p.evaluate(()=>document.documentElement.scrollHeight)
  console.log(name,h)
  await p.close()
}
await b.close()
