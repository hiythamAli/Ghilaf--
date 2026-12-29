import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/models`,{waitUntil:'networkidle2',timeout:60000}); await wait(2400)
try{await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()})}catch{}
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click())
await wait(1100); await p.screenshot({path:'/tmp/keys/comp/mine-cover.png'})
await wait(900); await p.screenshot({path:'/tmp/keys/comp/mine-config.png'})
await b.close(); console.log('ok')
