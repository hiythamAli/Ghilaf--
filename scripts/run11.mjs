import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tapAt=async(x,y)=>{ await touch('touchStart',[{x,y,id:1}]); await wait(60); await touch('touchEnd',[]); await wait(420) }
const dragAt=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',[{x:x1,y:y1,id:1}]); for(let i=1;i<=steps;i++){ await wait(16); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]) } await wait(40); await touch('touchEnd',[]); await wait(450) }
const box=async s=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,l:r.x,t:r.y,w:r.width,h:r.height}},s)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(1700)
// colour popover by tap on the case
const cs0=await box('.bld2-case'); await tapAt(cs0.x, cs0.y); await wait(600)
const popOpen=await p.evaluate(()=>!!document.querySelector('.bld2-pop'))
await p.screenshot({path:'/tmp/keys/x1-picker.png'})
await tapAt(cs0.x, cs0.y); await wait(300)
// add 2 patches via board+detail
let add=await box('.bld2-stack-add'); await tapAt(add.x,add.y); await wait(600)
let pin=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-pin')].find(el=>{const r=el.getBoundingClientRect(); return r.x>40&&r.right<innerWidth-40&&r.y>120&&r.bottom<innerHeight-160}); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})
await tapAt(pin.x,pin.y); await wait(700)
const nameShown=await p.evaluate(()=>document.querySelector('.sh-head h2')?.textContent)
await p.screenshot({path:'/tmp/keys/x2-detail.png'})
let a=await box('.sh-add'); if(a) await tapAt(a.x,a.y)
let pl=await box('.sh-step button:last-child'); if(pl) await tapAt(pl.x,pl.y)
let x=await box('.sh-x'); if(x) await tapAt(x.x,x.y); await wait(400)
let done=await box('.bld2-trayadd'); await tapAt(done.x,done.y); await wait(600)
// place both
for (let k=0;k<2;k++){ const st=await box('.bld2-stack-top'); if(!st) break; const cs=await box('.bld2-case'); await dragAt(st.x,st.y, cs.x+[0,26][k], cs.t+cs.h*[0.55,0.62][k]) }
const meta=await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | '))
// try dragging a placed patch onto the camera block
const it=await box('.bld2-it'); const cs=await box('.bld2-case')
await dragAt(it.x,it.y, cs.l+cs.w*0.2, cs.t+cs.h*0.1, 14)
const itAfter=await p.evaluate(()=>{const e=document.querySelector('.bld2-it'); const r=e.getBoundingClientRect(); return {x:Math.round(r.x), y:Math.round(r.y)}})
await p.screenshot({path:'/tmp/keys/x3-camera.png'})
// bag + cart
const bag=await box('.bld2-actions button:last-child'); await tapAt(bag.x,bag.y); await wait(800)
await p.screenshot({path:'/tmp/keys/x4-bag.png'})
const vb=await box('.bld2-bagged-view'); if(vb){ await tapAt(vb.x,vb.y); await wait(1200) }
await p.screenshot({path:'/tmp/keys/x5-cart.png'})
console.log('popover',popOpen,'name',nameShown,'meta',meta,'item after camera drag',JSON.stringify(itAfter),'cart',await p.evaluate(()=>location.hash))
await b.close()
