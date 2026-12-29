import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
const tapAt=async(x,y)=>{ await touch('touchStart',x,y); await wait(60); await touch('touchEnd',x,y); await wait(450) }
const dragAt=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',x1,y1); for(let i=1;i<=steps;i++){ await wait(16); await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]}) } await wait(40); await touch('touchEnd',x2,y2); await wait(450) }
const box=async sel=>await p.evaluate(s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}},sel)
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(2200)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(2000)
// pick 3 different patches in the sheet, staying in it
let bx=await box('.bld2-stack-add'); await tapAt(bx.x,bx.y); await wait(500)
for (const idx of [15,13,8]) {
  const g=await box(`.bld2-grid button:nth-child(${idx+1})`); await tapAt(g.x,g.y); await wait(500)
  const a=await box('.sh-add'); if(a) await tapAt(a.x,a.y); await wait(400)
}
await p.screenshot({path:'/tmp/keys/f1-sheet.png'})
const done=await box('.sh-done'); await tapAt(done.x,done.y); await wait(600)
await p.screenshot({path:'/tmp/keys/f2-stacks.png'})
// drag each stack onto the case
for (let k=0;k<3;k++){
  const st=await box('.bld2-stack-top'); if(!st) break
  const cs=await box('.bld2-case')
  await dragAt(st.x,st.y, cs.x+[0,-30,30][k], cs.y+[-40,20,50][k])
}
await p.screenshot({path:'/tmp/keys/f3-case.png'})
console.log('items on case', await p.evaluate(()=>document.querySelectorAll('.bld2-it').length))
// swipe to change colour
const srcBefore=await p.evaluate(()=>document.querySelector('.bld2-case')?.getAttribute('src'))
const t=await box('.bld2-tray'); await dragAt(t.x+130,t.y+50,t.x-130,t.y+50,10); await wait(600)
const srcAfter=await p.evaluate(()=>document.querySelector('.bld2-case')?.getAttribute('src'))
console.log('case photo changed on swipe:', srcBefore!==srcAfter, (srcAfter||'').split('/').pop())
await p.screenshot({path:'/tmp/keys/f4-swipe.png'})
await b.close()
