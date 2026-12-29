import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(750) }
const drag=async(x1,y1,x2,y2,n=18)=>{ await T('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=n;i++){ await wait(18); await T('touchMove',[{x:x1+(x2-x1)*i/n,y:y1+(y2-y1)*i/n,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await T('touchEnd',[]); await wait(750) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const pickSticker=async(re)=>{ const d=await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re); return d }
const BASE='http://localhost:8099/'
await p.goto(BASE+'#/build',{waitUntil:'networkidle2',timeout:60000}); await wait(1500)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
const out={}
const addPatch=async(re)=>{
  const pill=(await R('.bld2-addbtn'))||(await R('.bld2-stack-add'))
  if(!pill) return 'nopill'
  await tap(pill.cx,pill.cy); await wait(1000)
  const st=await pickSticker(re); if(!st) return 'nosticker'
  await tap(st.cx,st.cy); await wait(800)
  const ad=await R('.pd-add'); if(ad){ await tap(ad.cx,ad.cy); await wait(400) }
  const px=await R('.pd-x'); if(px){ await tap(px.cx,px.cy); await wait(400) }
  const dn=await R('.board-done'); if(dn){ await tap(dn.cx,dn.cy); await wait(1200) }
  const s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
  if(s1&&cs) await drag(s1.cx,s1.cy, cs.x+cs.w*(0.35+Math.random()*0.3), cs.y+cs.h*(0.55+Math.random()*0.25))
  return 'ok'
}
out.p1=await addPatch('/st20[-._]')
// كفر تاني
const ac=await R('.bld2-addcase'); await tap(ac.cx,ac.cy); await wait(900)
const wi=await R('.which-item'); if(wi) await tap(wi.cx,wi.cy); await wait(1400)
out.chips=await p.evaluate(()=>[...document.querySelectorAll('.bld2-chip')].map(e=>e.innerText.replace(/\n/g,' ')))
out.p2=await addPatch('/st0?1[-._]|/st1[0-9][-._]/')
out.meta=await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | '))
out.items=await p.evaluate(()=>JSON.parse(localStorage.getItem('ghilaf.v1')).design.items.map(i=>({s:i.src.slice(-9),ci:i.ci,x:Math.round(i.x),y:Math.round(i.y)})))
await p.screenshot({path:'/tmp/k8/two.png'})
// سوّيباتش بين الكفرين
const tray=await R('.bld2-tray'); await drag(tray.x+tray.w*0.85, tray.y+tray.h*0.45, tray.x+tray.w*0.15, tray.y+tray.h*0.45, 14)
out.activeAfterSwipe=await p.evaluate(()=>JSON.parse(localStorage.getItem('ghilaf.v1')).design.active)
await p.screenshot({path:'/tmp/k8/swiped.png'})
// add to bag
const bagBtn=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(bagBtn.cx,bagBtn.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await tap(vb.cx,vb.cy); await wait(1600) }
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.prices=await p.evaluate(()=>[...document.querySelectorAll('.cart-line-side .price')].map(e=>e.textContent))
out.total=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
await p.screenshot({path:'/tmp/k8/cart.png'})
// reload على السلة
await p.reload({waitUntil:'networkidle2'}); await wait(1800)
out.afterReload=await p.evaluate(()=>({lines:document.querySelectorAll('.cart-line').length, total:document.querySelector('.cart-summary .total span:last-child')?.textContent, nav:document.querySelector('.nav-badge')?.textContent}))
// board gestures
await p.goto(BASE+'#/board',{waitUntil:'networkidle2'}); await wait(1800)
const before=await p.evaluate(()=>{const w=document.querySelector('.board-world'); return getComputedStyle(w).transform})
const bg=await R('.board-world')
await T('touchStart',[{x:150,y:400,id:1,radiusX:8,radiusY:8,force:1},{x:250,y:420,id:2,radiusX:8,radiusY:8,force:1}])
for(let i=1;i<=10;i++){ await wait(25); await T('touchMove',[{x:150-4*i,y:400-2*i,id:1,radiusX:8,radiusY:8,force:1},{x:250+4*i,y:420+2*i,id:2,radiusX:8,radiusY:8,force:1}]) }
await T('touchEnd',[]); await wait(500)
out.boardZoom={before, after:await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)}
await p.screenshot({path:'/tmp/k8/board-zoom.png'})
// pan على ستيكر (ما لازم يفتح الشيت)
const stk=await R('.board-sticker')
await drag(stk.cx,stk.cy, stk.cx+120, stk.cy+60, 12)
out.sheetOpenAfterPan=await p.evaluate(()=>!!document.querySelector('.pd'))
out.panAfter=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
await p.screenshot({path:'/tmp/k8/board-pan.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
