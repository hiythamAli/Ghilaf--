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
const out={}
await p.goto('http://localhost:8099/#/board',{waitUntil:'networkidle2'}); await wait(2000)
await p.screenshot({path:'/tmp/k14/board-big.png'})
out.stickerSize=await p.evaluate(()=>{const e=document.querySelector('.board-sticker'); const r=e.getBoundingClientRect(); return Math.round(r.width)})
await p.goto('http://localhost:8099/#/patches',{waitUntil:'networkidle2'}); await wait(2000)
const pins=await p.evaluate(()=>[...document.querySelectorAll('.ps-pin')].map(e=>{const r=e.getBoundingClientRect(); return {cx:r.x+r.width/2,cy:r.y+r.height/2,w:Math.round(r.width)}}).filter(p=>p.cx>0&&p.cy>100&&p.cy<600).slice(0,2))
out.pins=pins
if(pins[0]){ await tap(pins[0].cx,pins[0].cy); await wait(900)
  out.sheet=await p.evaluate(()=>!!document.querySelector('.sh'))
  const a1=await R('.sh-add'); out.addBtn=!!a1
  if(a1){ await tap(a1.cx,a1.cy); await wait(600) }
  out.bar1=await p.evaluate(()=>document.querySelector('.ps-count')?.textContent)
  const x1=await R('.sh-x'); if(x1){ await tap(x1.cx,x1.cy); await wait(600) }
}
await p.screenshot({path:'/tmp/k14/shop.png'})
const done=await R('.ps-done'); if(done) await tap(done.cx,done.cy); await wait(1800)
out.cart=await p.evaluate(()=>[...document.querySelectorAll('.cart-line')].map(e=>e.innerText.replace(/\n+/g,' | ')))
out.url=await p.evaluate(()=>location.hash)
console.log(JSON.stringify(out,null,1))
await b.close()
