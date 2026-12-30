import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({width:393,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2.75})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tap=async(x,y)=>{ await T('touchStart',[{x,y,id:1,radiusX:9,radiusY:9,force:1}]); await wait(70); await T('touchEnd',[]); await wait(800) }
const R=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},sel)
const BASE='http://localhost:8099/'
const out={}
await p.goto(BASE+'#/cases',{waitUntil:'networkidle2'}); await wait(1800)
out.desc=await p.evaluate(()=>document.querySelector('.cg-desc')?.textContent?.slice(0,60))
// منيو
await p.goto(BASE+'#/build',{waitUntil:'networkidle2'}); await wait(1600)
const menuBtn=await p.evaluate(()=>{const a=[...document.querySelectorAll('.nav-link')].find(e=>/Menu|القائمة/.test(e.textContent)); if(!a) return null; const r=a.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
if(menuBtn) await tap(menuBtn.cx,menuBtn.cy); await wait(900)
out.menu=await p.evaluate(()=>[...document.querySelectorAll('.menu-big a, .menu-small a')].slice(0,6).map(a=>a.textContent+'→'+a.getAttribute('href')))
await p.screenshot({path:'/tmp/k12/menu.png'})
// متجر الباتشات: اختار ٢ وتم
await p.goto(BASE+'#/patches',{waitUntil:'networkidle2'}); await wait(1600)
await p.evaluate(()=>{localStorage.removeItem('ghilaf.picked'); location.reload()}); await wait(2200)
const st=await p.evaluate(()=>{const e=document.querySelector('.board-sticker, .ps-sticker, [class*=sticker]'); if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2,cls:e.className}})
out.sticker=st
if(st){ await tap(st.cx,st.cy); await wait(800)
  const ad=await R('.pd-add, .sh-add'); if(ad){ await tap(ad.cx,ad.cy); await wait(500) }
  const px=await R('.pd-x, .sh-x'); if(px){ await tap(px.cx,px.cy); await wait(500) }
  const st2=await p.evaluate(()=>{const e=[...document.querySelectorAll('[class*=sticker]')][3]; if(!e) return null; const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2}})
  if(st2){ await tap(st2.cx,st2.cy); await wait(800); const ad2=await R('.pd-add, .sh-add'); if(ad2){ await tap(ad2.cx,ad2.cy); await wait(500) }; const px2=await R('.pd-x, .sh-x'); if(px2){ await tap(px2.cx,px2.cy); await wait(500) } }
}
out.barBefore=await p.evaluate(()=>document.querySelector('.ps-count')?.textContent)
const done=await R('.ps-done'); if(done) await tap(done.cx,done.cy); await wait(1800)
out.url=await p.evaluate(()=>location.hash)
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.total=await p.evaluate(()=>document.querySelector('.cart-summary .total span:last-child')?.textContent)
await p.screenshot({path:'/tmp/k12/patchshop-cart.png'})
console.log(JSON.stringify(out,null,1))
await b.close()
