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
const pick=async(re)=>await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re)
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1200)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1400)
let cs=await R('.bld2-case'); let s1=await R('.bld2-stack-top')
await drag(s1.cx,s1.cy, cs.x+cs.w*0.38, cs.y+cs.h*0.45)
pill=await R('.bld2-stack-add'); await tap(pill.cx,pill.cy); await wait(1300)
st=await pick('/st0?1[-._]|/st1[0-9][-._]/'); await tap(st.cx,st.cy); await wait(800)
ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1400)
const tops=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-top')].map(e=>{const r=e.getBoundingClientRect();return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
cs=await R('.bld2-case')
if(tops[0]) await drag(tops[0].cx,tops[0].cy, cs.x+cs.w*0.64, cs.y+cs.h*0.78)
out.tray=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack')].map(e=>e.innerText.replace(/\n/g,' ')))
await p.screenshot({path:'/tmp/k15/tray.png'})
// معاينة
const exp=await p.evaluate(()=>{const e=document.querySelector('.bld2-round'); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(exp.cx,exp.cy); await wait(900)
out.viewerPatches=await p.evaluate(()=>document.querySelectorAll('.bld2-viewer-patch').length)
await p.screenshot({path:'/tmp/k15/preview.png'})
const vx=await R('.bld2-viewer-x'); if(vx) await tap(vx.cx,vx.cy); await wait(600)
// سلة
const bagBtn=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(bagBtn.cx,bagBtn.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await tap(vb.cx,vb.cy); await wait(1700) }
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
await p.screenshot({path:'/tmp/k15/bag.png'})
// بورد: حجم + عنوان + موميمتم
await p.goto(BASE+'#/board',{waitUntil:'networkidle2'}); await wait(2000)
out.stickerPx=await p.evaluate(()=>Math.round(document.querySelector('.board-sticker').getBoundingClientRect().width))
await p.screenshot({path:'/tmp/k15/board.png'})
await T('touchStart',[{x:300,y:600,id:1,radiusX:9,radiusY:9,force:1}])
for(let i=1;i<=6;i++){ await wait(12); await T('touchMove',[{x:300-22*i,y:600-6*i,id:1,radiusX:9,radiusY:9,force:1}]) }
const rel=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
await T('touchEnd',[]); await wait(1100)
const end=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
const tx=t=>{const m=/matrix\(([^)]+)\)/.exec(t); const a=m?m[1].split(','):[]; return a.length?+a[4]:0}
out.glide=+(tx(end)-tx(rel)).toFixed(0)
out.titleOpacity=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-title')).opacity)
console.log(JSON.stringify(out,null,1))
await b.close()
