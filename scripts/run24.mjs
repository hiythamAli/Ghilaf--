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
const D=async()=>await p.evaluate(()=>{const j=JSON.parse(localStorage.getItem('ghilaf.v1')); return {cases:j.design.caseList, items:j.design.items.map(i=>i.ci), order:j.design.order.length, cart:j.cart.length}})
const BASE='http://localhost:8099/'
await p.goto(BASE+'#/build',{waitUntil:'networkidle2',timeout:60000}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
const out={}
const addPatch=async(re)=>{
  const pill=(await R('.bld2-addbtn'))||(await R('.bld2-stack-add')); if(!pill) return 'nopill'
  await tap(pill.cx,pill.cy); await wait(1000)
  const st=await pick(re); if(!st) return 'nosticker'
  await tap(st.cx,st.cy); await wait(800)
  const ad=await R('.pd-add'); if(ad){ await tap(ad.cx,ad.cy); await wait(400) }
  const px=await R('.pd-x'); if(px){ await tap(px.cx,px.cy); await wait(400) }
  const dn=await R('.board-done'); if(dn){ await tap(dn.cx,dn.cy); await wait(1200) }
  const s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
  if(s1&&cs) await drag(s1.cx,s1.cy, cs.x+cs.w*0.45, cs.y+cs.h*0.62)
  return 'ok'
}
await addPatch('/st20[-._]')
const ac=await R('.bld2-addcase'); await tap(ac.cx,ac.cy); await wait(900)
const wi=await R('.which-item'); await tap(wi.cx,wi.cy); await wait(1400)
await addPatch('/st0?1[-._]|/st1[0-9][-._]/')
out.two=await D()
// شيل الكفر التاني
const chipX=await p.evaluate(()=>{const c=[...document.querySelectorAll('.bld2-chip')].pop(); const b=c.querySelector('button'); const r=b.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(chipX.cx,chipX.cy); await wait(1000)
out.afterChipRemove=await D()
// add to bag
const bagBtn=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(bagBtn.cx,bagBtn.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await tap(vb.cx,vb.cy); await wait(1600) }
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.total1=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
await p.screenshot({path:'/tmp/k8/bag-final.png'})
// qty +
const plus=await R('.qty button:last-child'); await tap(plus.cx,plus.cy); await wait(700)
out.total2=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
// remove line
const tr=await R('.cart-trash'); await tap(tr.cx,tr.cy); await wait(700)
out.afterTrash=await p.evaluate(()=>({lines:document.querySelectorAll('.cart-line').length, empty:!!document.querySelector('.cart-empty, .cart-page h1')}))
// back to build: التصميم لسا موجود؟
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1800)
out.backToBuild=await p.evaluate(()=>({items:document.querySelectorAll('.bld2-it').length, meta:document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | ')}))
console.log(JSON.stringify(out,null,1))
await b.close()
