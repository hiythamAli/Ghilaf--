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
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
out.metrics=await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {w:Math.round(r.width),h:Math.round(r.height),pctW:+(r.width/innerWidth*100).toFixed(1)}}
  return {vw:innerWidth,vh:innerHeight,nav:g('.nav'),tray:g('.bld2-tray'),stage:g('.bld2-stage'),h1:g('.bld2-head h1'),stack:g('.bld2-stack'),addcase:g('.bld2-addcase')}
})
// باتشين للصورة
const pick=async(re)=>await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re)
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1200)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1400)
let cs=await R('.bld2-case'); let s1=await R('.bld2-stack-top')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.4, cs.y+cs.h*0.5)
await p.screenshot({path:'/tmp/k17/build.png'})
// معاينة
const exp=await p.evaluate(()=>{const e=document.querySelector('.bld2-round'); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(exp.cx,exp.cy); await wait(900)
out.viewer=await p.evaluate(()=>{const s=document.querySelector('.bld2-viewer-stage').getBoundingClientRect(); const i=document.querySelector('.bld2-viewer-stage > img').getBoundingClientRect(); return {stage:[Math.round(s.x),Math.round(s.width),Math.round(s.height)], img:[Math.round(i.x),Math.round(i.width),Math.round(i.height)], vw:innerWidth, patches:document.querySelectorAll('.bld2-viewer-patch').length}})
await p.screenshot({path:'/tmp/k17/preview.png'})
const vx=await R('.bld2-viewer-x'); if(vx) await tap(vx.cx,vx.cy); await wait(600)
// صفحة الكفرات: الفقرة
await p.goto(BASE+'#/cases',{waitUntil:'networkidle2'}); await wait(1800)
out.desc=await p.evaluate(()=>{const e=document.querySelector('.cg-desc'); return {text:e?.textContent?.slice(0,70), dir:getComputedStyle(e).direction}})
await p.screenshot({path:'/tmp/k17/cases.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
