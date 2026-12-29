import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/models`,{waitUntil:'networkidle2',timeout:60000}); await wait(2400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()})
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click()); await wait(1100)
console.log(await p.evaluate(()=>{const el=document.querySelector('.picker-fade'); if(!el) return 'no fade'; const c=getComputedStyle(el); return JSON.stringify({cls:el.className, op:c.opacity, bg:c.backgroundColor, filter:c.filter, z:c.zIndex, rect:el.getBoundingClientRect().toJSON()})}))
await b.close()
