import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(750) }
const drag=async(x1,y1,x2,y2,n=16)=>{ await T('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=n;i++){ await wait(18); await T('touchMove',[{x:x1+(x2-x1)*i/n,y:y1+(y2-y1)*i/n,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await T('touchEnd',[]); await wait(700) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const pick=async(re)=>{ const d=await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re); return d }
const D=async()=>await p.evaluate(()=>JSON.parse(localStorage.getItem('ghilaf.v1')).design.items.map(i=>({x:Math.round(i.x),y:Math.round(i.y),sc:+(i.sc||1).toFixed(2),r:i.r})))
await p.goto('http://localhost:8099/#/build',{waitUntil:'networkidle2'}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1000)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
let s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.5, cs.y+cs.h*0.55)
const out={}
out.placed=await D()
// pinch لأقصى حجم
const it=await p.evaluate(()=>{const e=document.querySelector('.bld2-it'); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await T('touchStart',[{x:it.cx-12,y:it.cy,id:1,radiusX:8,radiusY:8,force:1},{x:it.cx+12,y:it.cy,id:2,radiusX:8,radiusY:8,force:1}])
for(let i=1;i<=14;i++){ await wait(22); await T('touchMove',[{x:it.cx-12-5*i,y:it.cy,id:1,radiusX:8,radiusY:8,force:1},{x:it.cx+12+5*i,y:it.cy,id:2,radiusX:8,radiusY:8,force:1}]) }
await T('touchEnd',[]); await wait(600)
out.afterMaxPinch=await D()
// حاول تسحبه لآخر الكفر وهو مكبّر
const it2=await p.evaluate(()=>{const e=document.querySelector('.bld2-it'); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await drag(it2.cx,it2.cy, cs.x+cs.w*0.86, cs.y+cs.h*0.62, 14)
out.afterEdgeDragBig=await D()
const geo=await p.evaluate(()=>{const ce=document.querySelector('.bld2-case'); const ie=document.querySelector('.bld2-it'); if(!ce||!ie) return {gone:!ie}; const w=ce.getBoundingClientRect(); const i=ie.getBoundingClientRect(); return {caseRight:Math.round(w.right),caseBottom:Math.round(w.bottom),patchRight:Math.round(i.right),patchBottom:Math.round(i.bottom),patchLeft:Math.round(i.left),caseLeft:Math.round(w.left)}})
out.geo=geo; console.log(JSON.stringify(out))
await p.screenshot({path:'/tmp/k9/clamp.png'})
await b.close()
