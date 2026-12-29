import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
const tapAt=async(x,y)=>{ await touch('touchStart',x,y); await wait(60); await touch('touchEnd',x,y); await wait(450) }
const dragAt=async(x1,y1,x2,y2,steps=12)=>{ await touch('touchStart',x1,y1); for(let i=1;i<=steps;i++){ await wait(16); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]}) } await wait(40); await touch('touchEnd',x2,y2); await wait(500) }
const box=async sel=>await p.evaluate(s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}},sel)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2400)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2200)
// 1) open sheet, pick rose, ADD, then plus twice, then Add 3 patches
let bx=await box('.bld2-stack-add'); await tapAt(bx.x,bx.y); await wait(500)
let g=await box('.bld2-grid button:nth-child(15)'); await tapAt(g.x,g.y); await wait(600)
let add=await box('.sh-add'); await tapAt(add.x,add.y); await wait(500)
for(let i=0;i<2;i++){ const pl=await box('.sh-step button:last-child'); await tapAt(pl.x,pl.y) }
await p.screenshot({path:'/tmp/keys/t1-sheet.png'})
let done=await box('.sh-done'); console.log('done button', JSON.stringify(done)); await tapAt(done.x,done.y); await wait(700)
await p.screenshot({path:'/tmp/keys/t2-stacks.png'})
console.log('stacks', await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-count')].map(e=>e.textContent)), 'items', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length))
// 2) touch drag from stack to case
const st=await box('.bld2-stack-top'); const cs=await box('.bld2-case')
await dragAt(st.x,st.y,cs.x,cs.y-30)
console.log('after drag items', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length))
await p.screenshot({path:'/tmp/keys/t3-placed.png'})
// 3) swipe the case to change colour
const before=await p.evaluate(()=>getComputedStyle(document.querySelector('.bld2-tray')).backgroundColor)
const t=await box('.bld2-tray')
await dragAt(t.x+120, t.y+60, t.x-120, t.y+60, 10)
await wait(700)
const after=await p.evaluate(()=>getComputedStyle(document.querySelector('.bld2-tray')).backgroundColor)
console.log('tray colour before/after swipe', before, after)
await p.screenshot({path:'/tmp/keys/t4-swiped.png'})
// 4) pinch on the board
await p.evaluate(()=>{location.hash='#/board'}); await wait(2200)
const zoomBefore=await p.evaluate(()=>{const w=document.querySelector('.board-world'); return w?getComputedStyle(w).transform:'none'})
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:400,id:1},{x:240,y:400,id:2}]})
for(let i=1;i<=10;i++){ await wait(16); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:150-i*8,y:400,id:1},{x:240+i*8,y:400,id:2}]}) }
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await wait(600)
const zoomAfter=await p.evaluate(()=>{const w=document.querySelector('.board-world'); return w?getComputedStyle(w).transform:'none'})
console.log('zoom before', zoomBefore.slice(0,60), 'after', zoomAfter.slice(0,60))
await p.screenshot({path:'/tmp/keys/t5-board.png'})
await b.close()
