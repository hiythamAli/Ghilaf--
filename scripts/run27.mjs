import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(750) }
const drag=async(x1,y1,x2,y2,n=16)=>{ await T('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=n;i++){ await wait(18); await T('touchMove',[{x:x1+(x2-x1)*i/n,y:y1+(y2-y1)*i/n,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await T('touchEnd',[]); await wait(750) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const pick=async(re)=>{ const d=await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re); return d }
const BASE='http://localhost:8099/'
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1000)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
let s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.33, cs.y+cs.h*0.42)
pill=await R('.bld2-stack-add'); await tap(pill.cx,pill.cy); await wait(1200)
st=await pick('/st0?1[-._]|/st1[0-9][-._]/'); await tap(st.cx,st.cy); await wait(800)
ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
const tops=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-top')].map(e=>{const r=e.getBoundingClientRect();return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
cs=await R('.bld2-case')
if(tops[0]) await drag(tops[0].cx,tops[0].cy, cs.x+cs.w*0.66, cs.y+cs.h*0.80)
// قياس نسبة حجم الباتش لعرض صورة الكفر بالبناء
const built=await p.evaluate(()=>{
  const img=document.querySelector('.bld2-case'); const st=document.querySelector('.bld2-stage').getBoundingClientRect()
  const k=Math.min(st.width/img.naturalWidth, st.height/img.naturalHeight)
  const cw=img.naturalWidth*k, ch=img.naturalHeight*k
  const ox=(st.width-cw)/2, oy=(st.height-ch)/2
  const its=[...document.querySelectorAll('.bld2-it')].map(e=>{const r=e.getBoundingClientRect(); return {w:r.width, x:((r.x+r.width/2-st.x-ox)/cw*100), y:((r.y+r.height/2-st.y-oy)/ch*100)}})
  return {caseW:cw, caseH:ch, ratios:its.map(i=>+(i.w/cw*100).toFixed(1)), pos:its.map(i=>[+i.x.toFixed(1),+i.y.toFixed(1)])}
})
const tray=await R('.bld2-tray'); await p.screenshot({path:'/tmp/k10/built.png', clip:{x:tray.x,y:tray.y,width:tray.w,height:tray.h}})
const bagBtn=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(bagBtn.cx,bagBtn.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await tap(vb.cx,vb.cy); await wait(1800) }
const thumb=await p.evaluate(()=>{
  const box=document.querySelector('.cart-thumb'); const img=document.querySelector('.cart-thumb .casephoto img')
  const br=box.getBoundingClientRect(), ir=img.getBoundingClientRect()
  const pins=[...document.querySelectorAll('.cart-thumb-pins img')].map(e=>{const r=e.getBoundingClientRect(); return {w:r.width, x:(r.x+r.width/2-br.x)/br.width*100, y:(r.y+r.height/2-br.y)/br.height*100}})
  return {boxW:br.width, boxH:br.height, imgW:ir.width, imgH:ir.height, ratios:pins.map(i=>+(i.w/br.width*100).toFixed(1)), pos:pins.map(i=>[+i.x.toFixed(1),+i.y.toFixed(1)])}
})
const art=await R('.cart-line-art')
await p.screenshot({path:'/tmp/k10/thumb.png', clip:{x:art.x,y:art.y,width:art.w,height:art.h}})
await p.screenshot({path:'/tmp/k10/cart.png'})
console.log(JSON.stringify({built,thumb}))
await b.close()
