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
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(1800)
let bx=await box('.bld2-stack-add'); await tapAt(bx.x,bx.y); await wait(600)
await p.screenshot({path:'/tmp/keys/s1-board.png'})
// open detail of first patch, add 2, close -> back on the board
let g=await box('.bld2-grid button:nth-child(4)'); await tapAt(g.x,g.y); await wait(600)
await p.screenshot({path:'/tmp/keys/s2-detail.png'})
let a=await box('.sh-add'); if(a){ await tapAt(a.x,a.y); await wait(400) }
let pl=await box('.sh-step button:last-child'); if(pl) await tapAt(pl.x,pl.y)
await p.screenshot({path:'/tmp/keys/s3-added.png'})
let x=await box('.sh-x'); await tapAt(x.x,x.y); await wait(500)
let g2=await box('.bld2-grid button:nth-child(15)'); await tapAt(g2.x,g2.y); await wait(500)
let a2=await box('.sh-add'); if(a2){ await tapAt(a2.x,a2.y); await wait(400) }
let x2=await box('.sh-x'); await tapAt(x2.x,x2.y); await wait(400)
await p.screenshot({path:'/tmp/keys/s4-board2.png'})
let done=await box('.bld2-trayadd'); await tapAt(done.x,done.y); await wait(600)
await p.screenshot({path:'/tmp/keys/s5-tray.png'})
// drag one inside the case, one outside the case (should bounce back)
const st=await box('.bld2-stack-top'); const cs=await box('.bld2-case')
await dragAt(st.x,st.y, cs.x+cs.w*0.12, cs.y, 14)
await wait(400)
console.log('after inside drop items', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length))
const st2=await box('.bld2-stack-top')
if (st2) await dragAt(st2.x,st2.y, cs.l-18, cs.t+cs.h*0.5, 14)   // far left, outside the case
await wait(400)
console.log('after outside drop items', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length), 'stacks', await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-count')].map(e=>e.textContent)))
await p.screenshot({path:'/tmp/keys/s6-drop.png'})
await b.close()
