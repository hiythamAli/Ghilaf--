import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(800) }
await p.goto('http://localhost:8099/#/build',{waitUntil:'networkidle2'}); await wait(2200)
const box=await p.evaluate(()=>{const e=document.querySelector('.bld2-stage').getBoundingClientRect(); return {x:e.x,y:e.y,w:e.width,h:e.height}})
const crop={x:box.x-6,y:box.y-6,width:box.w+12,height:box.h+12}
const shots=[]
// ٤ ألوان
for (let i=0;i<4;i++){
  const st=await p.evaluate(()=>{const e=document.querySelector('.bld2-stage'); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height*0.62}})
  await tap(st.cx,st.cy); await wait(600)
  const dots=await p.evaluate(()=>[...document.querySelectorAll('.bld2-pop-row button')].map(e=>{const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
  if(dots[i]) await tap(dots[i].cx,dots[i].cy); await wait(700)
  await p.screenshot({path:`/tmp/k20/phone${i}.png`, clip:crop})
  // سكّر البوبوفر
  await tap(st.cx, st.cy+140); await wait(500)
}
// الطاري
const tray=await p.evaluate(()=>{const e=document.querySelector('.bld2-stacks')||document.querySelector('.bld2-addwrap'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}})
if(tray) await p.screenshot({path:'/tmp/k20/tray.png', clip:{x:tray.x,y:tray.y,width:tray.w,height:tray.h}})
await p.screenshot({path:'/tmp/k20/full.png'})
console.log(JSON.stringify({ok:true, tray}))
await b.close()
