import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const errs=[]; p.on('pageerror',e=>errs.push(e.message))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const jitter=async(x,y)=>{ const dx=(Math.random()-0.5)*6, dy=(Math.random()-0.5)*6; await touch('touchStart',[{x:x+dx,y:y+dy,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await touch('touchEnd',[]); await wait(560) }
const drag=async(x1,y1,x2,y2,steps=18)=>{ await touch('touchStart',[{x:x1,y:y1,id:1,radiusX:9,radiusY:9,force:1}]); for(let i=1;i<=steps;i++){ await wait(18); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1,radiusX:9,radiusY:9,force:1}]) } await wait(50); await touch('touchEnd',[]); await wait(600) }
const rect=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const out={}
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/board`,{waitUntil:'networkidle2',timeout:60000}); await wait(1400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
out.board=await p.evaluate(()=>({title:document.querySelector('.board-title')?.textContent, stickers:document.querySelectorAll('.board-sticker').length, bar:document.querySelector('.board-bar')?.innerText.replace(/\n/g,' | '), circles:document.querySelectorAll('.board-circle').length}))
await p.screenshot({path:'/tmp/keys4/a1-board.png'})
// tap first sticker in view
const st=await p.evaluate(()=>{const e=[...document.querySelectorAll('.board-sticker')].find(el=>{const r=el.getBoundingClientRect(); return r.x>20&&r.right<innerWidth-20&&r.y>150&&r.bottom<innerHeight-160}); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2,name:e.getAttribute('aria-label')}})
await jitter(st.cx,st.cy); await wait(800)
out.detail=await p.evaluate(()=>{const c=document.querySelector('.pd-card'); if(!c) return {open:false}; return {open:true, cat:document.querySelector('.pd-cat')?.innerText.replace(/\n/g,' '), head:document.querySelector('.pd-head')?.innerText.replace(/\n/g,' | '), desc:(document.querySelector('.pd-desc')?.textContent||'').slice(0,60), add:document.querySelector('.pd-add')?.innerText.replace(/\n/g,' | '), caseLine:document.querySelector('.pd-case')?.textContent, strip:document.querySelectorAll('.pd-striprow button').length}})
await p.screenshot({path:'/tmp/keys4/a2-detail.png'})
const ad=await rect('.pd-add'); if(ad) await jitter(ad.cx,ad.cy); await wait(500)
out.afterAdd=await p.evaluate(()=>({step:document.querySelector('.pd-step')?.innerText.replace(/\n/g,' '), check:document.querySelectorAll('.board-sticker-check').length}))
await p.screenshot({path:'/tmp/keys4/a3-added.png'})
const x=await rect('.pd-x'); if(x) await jitter(x.cx,x.cy); await wait(500)
await p.screenshot({path:'/tmp/keys4/a4-boardcheck.png'})
// collection sheet
const f=await rect('.board-filter'); if(f) await jitter(f.cx,f.cy); await wait(700)
out.coll=await p.evaluate(()=>{const c=document.querySelector('.coll-card'); if(!c) return {open:false}; return {open:true, rows:[...document.querySelectorAll('.coll-grid button')].map(b=>b.innerText.replace(/\n/g,' ')).slice(0,8), price:document.querySelector('.coll-price-l')?.innerText.replace(/\n/g,' ')}})
await p.screenshot({path:'/tmp/keys4/a5-collection.png'})
await jitter(200,200); await wait(400)
// done -> build
const dn=await rect('.board-done'); if(dn) await jitter(dn.cx,dn.cy); await wait(1200)
out.build=await p.evaluate(()=>({hash:location.hash, stacks:document.querySelectorAll('.bld2-stack').length, meta:document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | ')}))
await p.screenshot({path:'/tmp/keys4/a6-build.png'})
// place + move
const stk=await rect('.bld2-stack-top'); const cs=await rect('.bld2-case')
if(stk&&cs){ await drag(stk.cx,stk.cy, cs.x+cs.w*0.42, cs.y+cs.h*0.62) }
out.placed=await p.evaluate(()=>document.querySelectorAll('.bld2-it').length)
const it0=await rect('.bld2-it')
if(it0){ await drag(it0.cx,it0.cy, it0.cx+30, it0.cy-60) }
const it1=await rect('.bld2-it')
out.move={before:it0?[Math.round(it0.x),Math.round(it0.y)]:null, after:it1?[Math.round(it1.x),Math.round(it1.y)]:null}
await p.screenshot({path:'/tmp/keys4/a7-placed.png'})
out.errs=errs.slice(0,5)
console.log(JSON.stringify(out,null,1))
await b.close()
