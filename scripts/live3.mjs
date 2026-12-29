import pp from 'puppeteer-core'
const V=Date.now()
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
for (const w of [390,360]){
  const p=await b.newPage(); await p.setViewport({width:w,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.setCacheEnabled(false)
  await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${V}#/models`,{waitUntil:'networkidle2',timeout:60000})
  await new Promise(r=>setTimeout(r,2000))
  await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
  await new Promise(r=>setTimeout(r,1200))
  await p.screenshot({path:`/tmp/liveB-${w}.png`})
  console.log(w,'ok')
  await p.close()
}
await b.close()
