import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/`,{waitUntil:'networkidle2',timeout:60000}); await wait(2500)
await p.screenshot({path:'/tmp/keys/E2E-home.png'})
await p.evaluate(()=>{const a=[...document.querySelectorAll('a,button')].find(x=>/shop patches|باتش/i.test(x.textContent||'')); a?.click()}); await wait(2200)
await p.screenshot({path:'/tmp/keys/E2E-board.png'})
await b.close(); console.log(p.url())
