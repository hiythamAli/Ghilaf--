import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tapAt=async(x,y)=>{ await touch('touchStart',[{x,y,id:1}]); await wait(60); await touch('touchEnd',[]); await wait(400) }
const dragAt=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',[{x:x1,y:y1,id:1}]); for(let i=1;i<=steps;i++){ await wait(16); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]) } await wait(40); await touch('touchEnd',[]); await wait(450) }
const box=async s=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,l:r.x,t:r.y,w:r.width,h:r.height}},s)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(1700)
let add=await box('.bld2-stack-add'); await tapAt(add.x,add.y); await wait(600)
let pin=await p.evaluate(()=>{const e=[...document.querySelectorAll('.bld2-pin')].find(el=>{const r=el.getBoundingClientRect(); return r.x>40&&r.right<innerWidth-40&&r.y>120&&r.bottom<innerHeight-160}); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})
await tapAt(pin.x,pin.y); await wait(700)
let a=await box('.sh-add'); if(a) await tapAt(a.x,a.y)
for(let i=0;i<2;i++){ let pl=await box('.sh-step button:last-child'); if(pl) await tapAt(pl.x,pl.y) }
let x=await box('.sh-x'); if(x) await tapAt(x.x,x.y); await wait(400)
let done=await box('.bld2-trayadd'); await tapAt(done.x,done.y); await wait(600)
const cs=await box('.bld2-case')
await p.screenshot({path:'/tmp/keys/w0-before.png'})
let st=await box('.bld2-stack-top')
await dragAt(st.x,st.y, cs.l+cs.w*0.2, cs.t+cs.h*0.1, 14)   // over the camera block
const n1=await p.evaluate(()=>document.querySelectorAll('.bld2-it').length)
await p.screenshot({path:'/tmp/keys/w1-camera.png'})
st=await box('.bld2-stack-top')
await dragAt(st.x,st.y, cs.x, cs.t+cs.h*0.55, 14)           // inside, below the camera
const n2=await p.evaluate(()=>document.querySelectorAll('.bld2-it').length)
await p.screenshot({path:'/tmp/keys/w2-inside.png'})
st=await box('.bld2-stack-top')
if(st) await dragAt(st.x,st.y, cs.l-20, cs.t+cs.h*0.4, 14)  // outside the case
const n3=await p.evaluate(()=>document.querySelectorAll('.bld2-it').length)
await p.screenshot({path:'/tmp/keys/w3-outside.png'})
console.log('camera',n1,'inside',n2,'outside',n3)
await b.close()
