import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tapAt=async(x,y)=>{ await touch('touchStart',[{x,y,id:1}]); await wait(60); await touch('touchEnd',[]); await wait(400) }
const dragAt=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',[{x:x1,y:y1,id:1}]); for(let i=1;i<=steps;i++){ await wait(16); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]) } await wait(40); await touch('touchEnd',[]); await wait(450) }
const box=async s=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}},s)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(1800)
let bx=await box('.bld2-stack-add'); await tapAt(bx.x,bx.y); await wait(500)
for (const i of [16,14]) { const g=await box(`.bld2-grid button:nth-child(${i})`); await tapAt(g.x,g.y) }
const a=await box('.bld2-trayadd'); await tapAt(a.x,a.y); await wait(600)
for (let k=0;k<2;k++){ const st=await box('.bld2-stack-top'); const cs=await box('.bld2-case'); await dragAt(st.x,st.y,cs.x+[-20,20][k],cs.y+[-30,30][k]) }
console.log('after 2 placed:', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length), await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | ')))
const it=await box('.bld2-it')
await dragAt(it.x,it.y, it.x+40, it.y+330, 16)
await wait(600)
console.log('after drag off:', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length), await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | ')), 'stacks', await p.evaluate(()=>[...document.querySelectorAll('.bld2-stack-count')].map(e=>e.textContent)))
await p.screenshot({path:'/tmp/keys/r6-off.png'})
await b.close()
