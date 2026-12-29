import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(700) }
const drag=async(x1,y1,x2,y2,n=18)=>{ await T('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=n;i++){ await wait(18); await T('touchMove',[{x:x1+(x2-x1)*i/n,y:y1+(y2-y1)*i/n,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await T('touchEnd',[]); await wait(700) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const BASE='http://localhost:8099/'
await p.goto(BASE+'#/build',{waitUntil:'networkidle2',timeout:60000}); await wait(1500)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
const out={}
// patch 1 على الكفر الأول
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(900)
const pickSticker=async(re)=>{ const d=await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re); return d }
let st=await pickSticker('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); await tap(dn.cx,dn.cy); await wait(1200)
let s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.42, cs.y+cs.h*0.62)
// كفر تاني
const addCase=await R('.bld2-addcase'); await tap(addCase.cx,addCase.cy); await wait(900)
const wq=await R('.bld2-which button'); if(wq) await tap(wq.cx,wq.cy); await wait(1200)
// patch على الكفر التاني
pill=await R('.bld2-stack-add') || await R('.bld2-addbtn')
if(pill) { await tap(pill.cx,pill.cy); await wait(1000) }
st=await pickSticker('/st0?5[-._]|/st0[0-9][-._]/'); if(st){ await tap(st.cx,st.cy); await wait(800); ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400); px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400) }
dn=await R('.board-done'); if(dn){ await tap(dn.cx,dn.cy); await wait(1200) }
s1=await R('.bld2-stack-top'); cs=await R('.bld2-case')
if(s1&&cs) await drag(s1.cx,s1.cy, cs.x+cs.w*0.58, cs.y+cs.h*0.70)
out.meta=await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | '))
out.chips=await p.evaluate(()=>[...document.querySelectorAll('.bld2-chip')].map(e=>e.className+':'+e.innerText.replace(/\n/g,' ')))
out.state=await p.evaluate(()=>{const raw=localStorage.getItem('ghilaf.v1'); const j=JSON.parse(raw); return {cases:j.design?.caseList, items:j.design?.items?.map(i=>({src:i.src.slice(-8),x:Math.round(i.x),y:Math.round(i.y),sc:i.sc,ci:i.ci})), order:j.design?.order}})
await p.screenshot({path:'/tmp/k8/two-cases.png'})
// pinch scale على الباتش المحدد
const it=await p.evaluate(()=>{const e=document.querySelector('.bld2-it'); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
if(it){
  await T('touchStart',[{x:it.cx-14,y:it.cy,id:1,radiusX:8,radiusY:8,force:1},{x:it.cx+14,y:it.cy,id:2,radiusX:8,radiusY:8,force:1}])
  for(let i=1;i<=10;i++){ await wait(25); await T('touchMove',[{x:it.cx-14-3*i,y:it.cy,id:1,radiusX:8,radiusY:8,force:1},{x:it.cx+14+3*i,y:it.cy,id:2,radiusX:8,radiusY:8,force:1}]) }
  await T('touchEnd',[]); await wait(600)
}
out.afterPinch=await p.evaluate(()=>JSON.parse(localStorage.getItem('ghilaf.v1')).design.items.map(i=>({sc:i.sc,r:i.r})))
// add to bag
const bagBtn=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(bagBtn.cx,bagBtn.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await tap(vb.cx,vb.cy); await wait(1600) }
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.cartPrices=await p.evaluate(()=>[...document.querySelectorAll('.cart-line-side .price')].map(e=>e.textContent))
out.total=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
await p.screenshot({path:'/tmp/k8/cart-two.png'})
// reload -> persistence
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1800)
out.afterReload=await p.evaluate(()=>({chips:document.querySelectorAll('.bld2-chip').length, items:document.querySelectorAll('.bld2-it').length, meta:document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | '), cartLines:document.querySelectorAll('.cart-line').length, navBag:document.querySelector('.nav a[href="#/cart"]')?.textContent}))
await p.screenshot({path:'/tmp/k8/after-reload.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
