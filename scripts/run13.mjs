import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const logs=[]
p.on('console',m=>logs.push('CONSOLE '+m.type()+': '+m.text()))
p.on('pageerror',e=>logs.push('PAGEERROR '+e.message))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const jitter=async(x,y)=>{ const dx=(Math.random()-0.5)*6, dy=(Math.random()-0.5)*6; await touch('touchStart',[{x:x+dx,y:y+dy,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await touch('touchEnd',[]); await wait(550) }
const drag=async(x1,y1,x2,y2,steps=18)=>{ await touch('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=steps;i++){ await wait(18); await touch('touchMove',[{x:x1+(x2-x1)*i/steps+(Math.random()-0.5)*2,y:y1+(y2-y1)*i/steps+(Math.random()-0.5)*2,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(50); await touch('touchEnd',[]); await wait(600) }
const rect=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2,ta:cs.touchAction,ov:cs.overflow,pos:cs.position}},sel)
const out={}
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(1500)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
out.vh=await p.evaluate(()=>innerHeight)
out.touchActions=await p.evaluate(()=>['.bld2-layer','.bld2-case','.bld2-pin','.bld2-it','.bld2-pan','body'].map(s=>{const e=document.querySelector(s); return s+':'+(e?getComputedStyle(e).touchAction:'-')}))
// open board
let add=await rect('.bld2-stack-add'); await jitter(add.cx,add.cy); await wait(700)
out.pins=await p.evaluate(()=>document.querySelectorAll('.bld2-pin').length)
// tap a patch
const pin=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-pin')].find(el=>{const r=el.getBoundingClientRect(); return r.x>30&&r.right<innerWidth-30&&r.y>140&&r.bottom<innerHeight-200}); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await jitter(pin.cx,pin.cy); await wait(800)
out.sheet=await p.evaluate(()=>{const sh=document.querySelector('.sh'); const card=document.querySelector('.sh-card'); const hero=document.querySelector('.sh-hero'); if(!sh) return {open:false};
 const t=s=>{const e=document.querySelector(s); return e?e.innerText.replace(/\n/g,' | ').slice(0,160):null}
 const rc=card?card.getBoundingClientRect():null, rh=hero?hero.getBoundingClientRect():null
 return {open:true, head:t('.sh-head'), cat:t('.sh-cat'), sub:t('.sh-sub'), addBtn:!!document.querySelector('.sh-add'), heroH:rh?Math.round(rh.height):null, cardTop:rc?Math.round(rc.y):null, cardBottom:rc?Math.round(rc.bottom):null, vh:innerHeight, cardPos:card?getComputedStyle(card).position:null}})
await p.screenshot({path:'/tmp/keys3/z1-detail.png'})
// tap add
let a=await rect('.sh-add'); if(a) await jitter(a.cx,a.cy); await wait(600)
out.afterAdd=await p.evaluate(()=>{const st=document.querySelector('.sh-step'); const done=document.querySelector('.sh-done'); return {stepper:st?st.innerText.replace(/\n/g,' '):null, done:done?done.innerText.replace(/\n/g,' | '):null, order:document.querySelector('.sh-order')?.innerText}})
await p.screenshot({path:'/tmp/keys3/z2-added.png'})
// close + done
let x=await rect('.sh-x'); if(x) await jitter(x.cx,x.cy); await wait(400)
let dn=await rect('.bld2-trayadd'); if(dn) await jitter(dn.cx,dn.cy); await wait(700)
// place on case
const st0=await rect('.bld2-stack-top'); const cs=await rect('.bld2-case')
out.stackExists=!!st0
if(st0&&cs){ await drag(st0.cx,st0.cy, cs.x+cs.w*0.4, cs.y+cs.h*0.62) }
out.placed=await p.evaluate(()=>document.querySelectorAll('.bld2-it').length)
const it0=await rect('.bld2-it')
if(it0){ await drag(it0.cx,it0.cy, it0.cx+40, it0.cy-70) }
const it1=await rect('.bld2-it')
out.move={before:it0?{x:Math.round(it0.x),y:Math.round(it0.y)}:null, after:it1?{x:Math.round(it1.x),y:Math.round(it1.y)}:null}
await p.screenshot({path:'/tmp/keys3/z3-move.png'})
out.logs=logs.slice(0,12)
console.log(JSON.stringify(out,null,1))
await b.close()
