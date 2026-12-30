import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(750) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const BASE='http://localhost:8099/'
const out={}
// ── ١) البورد: عنوان + موميمتم
await p.goto(BASE+'#/board',{waitUntil:'networkidle2'}); await wait(2000)
await p.screenshot({path:'/tmp/k11/board-before.png'})
out.titleBefore=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-title')).opacity)
// فليك سريع
await T('touchStart',[{x:300,y:600,id:1,radiusX:9,radiusY:9,force:1}])
for(let i=1;i<=6;i++){ await wait(12); await T('touchMove',[{x:300-22*i,y:600-6*i,id:1,radiusX:9,radiusY:9,force:1}]) }
const panAtRelease=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
await T('touchEnd',[]);
await wait(120)
const pan120=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
await wait(500)
const pan620=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
await wait(900)
const panEnd=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-world')).transform)
const tx=t=>{const m=/matrix\(([^)]+)\)/.exec(t); const a=m?m[1].split(','):[]; return a.length?[+a[4],+a[5]]:[0,0]}
out.flick={release:tx(panAtRelease),t120:tx(pan120),t620:tx(pan620),end:tx(panEnd)}
out.glideAfterRelease=+(tx(panEnd)[0]-tx(panAtRelease)[0]).toFixed(1)
out.titleAfter=await p.evaluate(()=>getComputedStyle(document.querySelector('.board-title')).opacity)
await p.screenshot({path:'/tmp/k11/board-after.png'})
// ── ٢) السلة: كفر + باتشات سطور
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1500)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
const pick=async(re)=>await p.evaluate(src=>{const rx=new RegExp(src); const e=[...document.querySelectorAll('.board-sticker')].find(el=>rx.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}},re)
const drag=async(x1,y1,x2,y2,n=14)=>{ await T('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=n;i++){ await wait(18); await T('touchMove',[{x:x1+(x2-x1)*i/n,y:y1+(y2-y1)*i/n,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(60); await T('touchEnd',[]); await wait(700) }
let pill=await R('.bld2-addbtn'); await tap(pill.cx,pill.cy); await wait(1000)
let st=await pick('/st20[-._]'); await tap(st.cx,st.cy); await wait(800)
let ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
let px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
let dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
let s1=await R('.bld2-stack-top'), cs=await R('.bld2-case')
if(s1&&cs) await drag(s1.cx,s1.cy, cs.x+cs.w*0.35, cs.y+cs.h*0.45)
pill=await R('.bld2-stack-add'); await tap(pill.cx,pill.cy); await wait(1200)
st=await pick('/st0?1[-._]|/st1[0-9][-._]/'); await tap(st.cx,st.cy); await wait(800)
ad=await R('.pd-add'); if(ad) await tap(ad.cx,ad.cy); await wait(400)
px=await R('.pd-x'); if(px) await tap(px.cx,px.cy); await wait(400)
dn=await R('.board-done'); if(dn) await tap(dn.cx,dn.cy); await wait(1300)
const tops=await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-top')].map(e=>{const r=e.getBoundingClientRect();return {cx:r.x+r.width/2,cy:r.y+r.height/2}}))
cs=await R('.bld2-case')
if(tops[0]) await drag(tops[0].cx,tops[0].cy, cs.x+cs.w*0.65, cs.y+cs.h*0.78)
const bagBtn=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-round')].pop(); const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
await tap(bagBtn.cx,bagBtn.cy); await wait(900)
const vb=await R('.bld2-bagged-view'); if(vb){ await tap(vb.cx,vb.cy); await wait(1700) }
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.prices=await p.evaluate(()=>[...document.querySelectorAll('.cart-line-side .price')].map(e=>e.textContent))
out.total=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
await p.screenshot({path:'/tmp/k11/bag.png'})
// ── ٣) المنيو + متجر الكفرات
await p.goto(BASE+'#/cases',{waitUntil:'networkidle2'}); await wait(1800)
out.cases={cards:await p.evaluate(()=>document.querySelectorAll('.cg-card').length), title:await p.evaluate(()=>document.querySelector('.cg-title')?.textContent), first:await p.evaluate(()=>document.querySelector('.cg-card a')?.getAttribute('href'))}
await p.screenshot({path:'/tmp/k11/cases.png'})
await p.goto(BASE+'#/patches',{waitUntil:'networkidle2'}); await wait(1600)
out.patches={cards:await p.evaluate(()=>document.querySelectorAll('.cat-tile').length), title:await p.evaluate(()=>document.querySelector('.patches-title')?.textContent)}
await p.screenshot({path:'/tmp/k11/patches.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
