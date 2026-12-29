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
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2,vis:r.width>0&&r.height>0}},sel)
const pick=async(re)=>{ const d=await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re); return d }
const D=async()=>await p.evaluate(()=>{const j=JSON.parse(localStorage.getItem('ghilaf.v1')); return {cases:j.design.caseList, items:j.design.items.map(i=>({s:i.src.slice(-9),ci:i.ci,x:Math.round(i.x),y:Math.round(i.y)})), order:j.design.order, active:j.design.active}})
const BASE='http://localhost:8099/'
await p.goto(BASE+'#/build',{waitUntil:'networkidle2',timeout:60000}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
const out={}
// patch 1
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1000)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1200)
let s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.42, cs.y+cs.h*0.62)
out.d1=await D()
// case 2
const ac=await R('.bld2-addcase'); out.addcaseBox=ac; await tap(ac.cx,ac.cy); await wait(1000)
const wi=await R('.which-item'); await tap(wi.cx,wi.cy); await wait(1400)
out.d2=await D()
out.addBtns=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-add,.bld2-addbtn')].map(e=>{const r=e.getBoundingClientRect();return {cls:e.className,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width)}}))
pill=(await R('.bld2-stack-add'))||(await R('.bld2-addbtn'))
await tap(pill.cx,pill.cy); await wait(1200)
out.onBoard=await p.evaluate(()=>!!document.querySelector('.board'))
st=await pick('/st0?1[-._]|/st1[0-9][-._]/')
out.sticker=st
await tap(st.cx,st.cy); await wait(900)
out.sheetOpen=await p.evaluate(()=>!!document.querySelector('.pd'))
ad=await R('.pd-add'); out.adBox=ad; if(ad) await tap(ad.cx,ad.cy); await wait(500)
px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1400)
out.d3=await D()
out.stacks=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack')].map(e=>e.innerText.replace(/\n/g,' ')))
s1=await R('.bld2-stack-top'); cs=await R('.bld2-case')
out.geo={s1,cs}
if(s1&&cs) await drag(s1.cx,s1.cy, cs.x+cs.w*0.55, cs.y+cs.h*0.68)
out.d4=await D()
await p.screenshot({path:'/tmp/k8/case2.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
