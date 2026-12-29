import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(600)
await p.evaluate(()=>document.querySelectorAll('.bld2-grid button')[3]?.click()); await wait(500)
await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(400)
for(let i=0;i<2;i++){ await p.evaluate(()=>document.querySelector('.sh-step button:last-child')?.click()); await wait(300) }
await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400)
await p.evaluate(()=>document.querySelector('.bld2-trayhead button')?.click()); await wait(500)
console.log(await p.evaluate(()=>{const im=document.querySelector('.bld2-stack-pile img'); const cs=getComputedStyle(im); const r=im.getBoundingClientRect(); const c=document.querySelector('.bld2-stack-count').getBoundingClientRect(); const s=document.querySelector('.bld2-stack').getBoundingClientRect(); return JSON.stringify({bg:cs.backgroundColor, box:cs.boxShadow, src:im.currentSrc.slice(-30), img:[r.x-s.x,r.y-s.y,r.width,r.height], badge:[c.x-s.x,c.y-s.y], stack:[s.width,s.height]})}))
const el=await p.$('.bld2-stacks'); await el.screenshot({path:'/tmp/keys/zoomst.png'})
await b.close()
