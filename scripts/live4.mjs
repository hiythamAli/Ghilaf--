import pp from 'puppeteer-core'
const V=Date.now()
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setCacheEnabled(false)
for (const [n,r] of [['home','#/'],['models','#/models'],['build','#/build']]) {
  await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${V}${r}`,{waitUntil:'networkidle2',timeout:60000})
  await new Promise(t=>setTimeout(t,3200))
  await p.screenshot({path:`/tmp/lv-${n}.png`})
  console.log(n, await p.evaluate(()=>document.documentElement.dir+' '+[...document.styleSheets].map(s=>s.href).join('').split('/').pop()))
}
await b.close()
