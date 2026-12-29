import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2500)
await p.evaluate(()=>localStorage.removeItem('ghilaf.picked')); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
// add 2 patches
for (const n of [3,5]) {
  await p.evaluate(()=>document.querySelector('.bld2-stack-add')?.click()); await wait(600)
  await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(), n); await wait(600)
  await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(400)
  await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400)
}
// place one patch on the case
await p.evaluate(()=>{const st=document.querySelector('.bld2-stack'); const r=st.getBoundingClientRect(); const s=document.querySelector('.bld2-stage'); const q=s.getBoundingClientRect();
 st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+20,clientY:r.y+20}));
 s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:q.x+q.width/2,clientY:q.y+q.height/2}));}); await wait(800)
await p.screenshot({path:'/tmp/keys/E2E-placed.png'})
// add to bag
await p.evaluate(()=>document.querySelectorAll('.bld2-round')[1]?.click()); await wait(400)
await p.screenshot({path:'/tmp/keys/E2E-toast.png'})
await wait(900)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/cart`,{waitUntil:'networkidle2'}); await wait(2200)
await p.screenshot({path:'/tmp/keys/E2E-cart.png',fullPage:false})
await b.close(); console.log('ok')
