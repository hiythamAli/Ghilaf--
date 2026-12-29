import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
const add=async(n)=>{ await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(600); await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(),n); await wait(550); await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(450); await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400) }
await add(3); await add(3); await add(3); await add(5); await add(5)
await p.evaluate(()=>{ document.querySelector('.bld2-trayhead button')?.click() })
await wait(600)
await p.screenshot({path:'/tmp/keys/comp/mine-stacks.png'})
// drag one patch onto the case to show the count drop
await p.evaluate(()=>{ const st=document.querySelector('.bld2-stack-top'); const r=st.getBoundingClientRect(); const ev=(t,x,y)=>st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1})); ev('pointerdown',r.x+r.width/2,r.y+r.height/2) })
await wait(200)
await p.evaluate(()=>{ const st=document.querySelector('.bld2-case'); const r=st.getBoundingClientRect(); const ev=(t,x,y)=>document.querySelector('.bld2-stage').dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1})); ev('pointerup',r.x+r.width/2,r.y+r.height*0.45) })
await wait(700)
await p.screenshot({path:'/tmp/keys/comp/mine-placed.png'})
await p.evaluate(()=>document.querySelector('.bld2-actions button:last-child')?.click()); await wait(500)
await p.screenshot({path:'/tmp/keys/comp/mine-toast.png'})
await b.close(); console.log('ok')
