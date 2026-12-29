import pp from 'puppeteer-core'
const V=Date.now()
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
for (const w of [390,360]){
  const p=await b.newPage(); await p.setViewport({width:w,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
  await p.setCacheEnabled(false)
  await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${V}#/models`,{waitUntil:'networkidle2',timeout:60000})
  await new Promise(r=>setTimeout(r,2500))
  const h=await p.evaluate(()=>document.querySelectorAll('.picker-row').length)
  await p.screenshot({path:`/tmp/live-${w}.png`})
  console.log(w,'rows',h, 'css', await p.evaluate(()=>[...document.styleSheets].map(s=>s.href).join(',')))
  await p.close()
}
await b.close()
