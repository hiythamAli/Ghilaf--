import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(800) }
const drag=async(x1,y1,x2,y2,n=14)=>{ await T('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=n;i++){ await wait(18); await T('touchMove',[{x:x1+(x2-x1)*i/n,y:y1+(y2-y1)*i/n,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await T('touchEnd',[]); await wait(800) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const BASE='http://localhost:8099/'
const out={}
// ── التكديس ──
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
const pick=async(re)=>await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re)
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1000)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
let cs=await R('.bld2-case'); let s1=await R('.bld2-stack-top')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.5, cs.y+cs.h*0.55)
pill=await R('.bld2-stack-add'); await tap(pill.cx,pill.cy); await wait(1200)
st=await pick('/st0?1[-._]|/st1[0-9][-._]/'); await tap(st.cx,st.cy); await wait(800)
ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
const tops=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-top')].map(e=>{const r=e.getBoundingClientRect();return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
cs=await R('.bld2-case')
if(tops[0]) await drag(tops[0].cx,tops[0].cy, cs.x+cs.w*0.5, cs.y+cs.h*0.55) // نفس المكان بالظبط
await wait(600)
out.afterStack=await p.evaluate(()=>{
  const its=[...document.querySelectorAll('.bld2-it')].map(e=>{const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}})
  const d=its.length>1?Math.hypot(its[0].x-its[1].x, its[0].y-its[1].y):0
  return {n:its.length, dist:+d.toFixed(1), need:its.length>1?+(((its[0].w+its[1].w)/2)*1.0).toFixed(1):0, items:its.map(i=>[Math.round(i.x),Math.round(i.y)])}
})
await p.screenshot({path:'/tmp/k13/push.png'})
// ── متجر الباتشات ──
await p.goto(BASE+'#/patches',{waitUntil:'networkidle2'}); await wait(1800)
await p.evaluate(()=>{localStorage.removeItem('ghilaf.picked'); sessionStorage.clear(); location.reload()}); await wait(2200)
const pins=await p.evaluate(()=>[...document.querySelectorAll('.ps-pin')].slice(0,3).map(e=>{const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
out.pins=pins.length
if(pins[0]){ await tap(pins[0].cx,pins[0].cy); await wait(900)
  const a1=await R('.sh-add'); if(a1){ await tap(a1.cx,a1.cy); await wait(500) }
  const x1=await R('.sh-x'); if(x1){ await tap(x1.cx,x1.cy); await wait(600) }
}
if(pins[2]){ await tap(pins[2].cx,pins[2].cy); await wait(900)
  const a2=await R('.sh-add'); if(a2){ await tap(a2.cx,a2.cy); await wait(500) }
  const x2=await R('.sh-x'); if(x2){ await tap(x2.cx,x2.cy); await wait(600) }
}
out.bar=await p.evaluate(()=>document.querySelector('.ps-count')?.textContent)
await p.screenshot({path:'/tmp/k13/shop.png'})
const done=await R('.ps-done'); if(done) await tap(done.cx,done.cy); await wait(1800)
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.total=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
await p.screenshot({path:'/tmp/k13/shopcart.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
