import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(800) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const pick=async(i)=>await p.evaluate(n=>{const e=[...document.querySelectorAll('.board-sticker')][n]; if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},i)
await p.goto('http://localhost:8099/#/build',{waitUntil:'networkidle2'}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2200)
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1200)
for (const idx of [3,10,20,30]) {
  const st=await pick(idx); if(!st) continue
  await tap(st.cx,st.cy); await wait(700)
  const ad=await R('.pd-add'); if(ad){ await tap(ad.cx,ad.cy); await wait(400) }
  const px=await R('.pd-x'); if(px){ await tap(px.cx,px.cy); await wait(400) }
}
const dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1600)
const tray=await R('.bld2-tray')
await p.screenshot({path:'/tmp/k22/tray.png', clip:{x:tray.x,y:tray.y,width:tray.w,height:tray.h}})
await p.screenshot({path:'/tmp/k22/full.png'})
console.log(JSON.stringify({stacks:await p.evaluate(()=>document.querySelectorAll('.bld2-stack').length)}))
await b.close()
