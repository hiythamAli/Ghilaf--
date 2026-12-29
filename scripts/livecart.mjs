import pp from 'puppeteer-core'
const V=Date.now()
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setCacheEnabled(false)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${V}#/build`,{waitUntil:'networkidle2',timeout:60000})
await new Promise(t=>setTimeout(t,2500))
for (let i=0;i<2;i++){const el=await p.$('.bld2-round:last-child'); if(el) await el.click(); await new Promise(t=>setTimeout(t,600))}
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${V}#/cart`,{waitUntil:'networkidle2',timeout:60000})
await new Promise(t=>setTimeout(t,2000))
await p.screenshot({path:'/tmp/lvcart.png'}); console.log('ok', await p.evaluate(()=>document.querySelector('.cart-disc input')?.placeholder))
await b.close()
