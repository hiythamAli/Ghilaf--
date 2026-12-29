import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
const tapAt=async(x,y)=>{ await touch('touchStart',[{x,y,id:1}]); await wait(60); await touch('touchEnd',[]); await wait(420) }
const dragAt=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',[{x:x1,y:y1,id:1}]); for(let i=1;i<=steps;i++){ await wait(16); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]) } await wait(40); await touch('touchEnd',[]); await wait(450) }
const box=async sel=>await p.evaluate(s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,l:r.x,t:r.y,w:r.width,h:r.height}},sel)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
// 1) tray: select 3 different patches
let bx=await box('.bld2-stack-add'); await tapAt(bx.x,bx.y); await wait(600)
for (const idx of [16,14,9]) { const g=await box(`.bld2-grid button:nth-child(${idx})`); await tapAt(g.x,g.y); await wait(250) }
await p.screenshot({path:'/tmp/keys/r1-select.png'})
const addBtn=await box('.bld2-trayadd'); console.log('add button text', await p.evaluate(()=>document.querySelector('.bld2-trayadd')?.innerText.replace(/\n/g,' | ')))
await tapAt(addBtn.x,addBtn.y); await wait(700)
await p.screenshot({path:'/tmp/keys/r2-tray.png'})
console.log('stacks', await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-count')].map(e=>e.textContent)))
// 2) drag each onto the case
for (let k=0;k<3;k++){
  const st=await box('.bld2-stack-top'); if(!st) break
  const cs=await box('.bld2-case')
  await dragAt(st.x,st.y, cs.x+[-25,25,0][k], cs.y+[-45,15,55][k])
}
console.log('placed', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length), 'meta', await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | ')))
await p.screenshot({path:'/tmp/keys/r3-case.png'})
// 3) swipe to next colour and back
const cs=await box('.bld2-case')
const srcA=await p.evaluate(()=>document.querySelector('.bld2-case')?.getAttribute('src'))
await dragAt(cs.x+60, cs.t+cs.h-30, cs.x-60, cs.t+cs.h-30, 10); await wait(700)
const srcB=await p.evaluate(()=>document.querySelector('.bld2-case')?.getAttribute('src'))
await p.screenshot({path:'/tmp/keys/r4-swipe1.png'})
await dragAt(cs.x-60, cs.t+cs.h-30, cs.x+60, cs.t+cs.h-30, 10); await wait(700)
const srcC=await p.evaluate(()=>document.querySelector('.bld2-case')?.getAttribute('src'))
await p.screenshot({path:'/tmp/keys/r5-swipe2.png'})
console.log('swipe:', (srcA||'').split('/').pop(), '->', (srcB||'').split('/').pop(), '->', (srcC||'').split('/').pop())
await b.close()
