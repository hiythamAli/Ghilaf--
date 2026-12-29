import pp from 'puppeteer-core'
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const cdp=await p.createCDPSession()
const touch=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts})
const tapAt=async(x,y)=>{ await touch('touchStart',[{x,y,id:1}]); await wait(60); await touch('touchEnd',[]); await wait(500) }
const dragAt=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',[{x:x1,y:y1,id:1}]); for(let i=1;i<=steps;i++){ await wait(16); await touch('touchMove',[{x:x1+(x2-x1)*i/steps,y:y1+(y2-y1)*i/steps,id:1}]) } await wait(40); await touch('touchEnd',[]); await wait(500) }
const rect=async sel=>await p.evaluate(x=>{const e=document.querySelector(x); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2,r:r.right,b:r.bottom}},sel)
const pinRect=async st=>await p.evaluate(n=>{const re=new RegExp('/st'+n+'[-._]'); const e=[...document.querySelectorAll('.bld2-pin')].find(el=>re.test(el.querySelector('img')?.src||'')); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}},st)
const bringPin=async st=>{ for(let k=0;k<8;k++){ const r=await pinRect(st); if(!r) return null; if(r.cx>50&&r.cx<340&&r.cy>180&&r.cy<640) return r; const pan=await rect('.bld2-pan'); const dx=Math.max(-200,Math.min(200,(pan.cx-r.cx))), dy=Math.max(-200,Math.min(200,(pan.cy-r.cy))); await dragAt(pan.cx,pan.cy,pan.cx+dx,pan.cy+dy,10) } return await pinRect(st) }
const pickPatch=async st=>{ const r=await bringPin(st); if(!r) return {err:'pin '+st+' not found'}; await tapAt(r.cx,r.cy); await wait(600); const h=await p.evaluate(()=>document.querySelector('.sh-head h2')?.textContent); return {rect:r,name:h} }
await p.goto(`https://hiythamali.github.io/Ghilaf--/?v=${Date.now()}#/build`,{waitUntil:'networkidle2',timeout:60000}); await wait(1500)
await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.reload({waitUntil:'networkidle2'}); await wait(1800)
const lang=await p.evaluate(()=>({html:document.documentElement.lang,dir:document.documentElement.dir,body:document.body.innerText.slice(0,400)}))
// open tray
const add=await rect('.bld2-stack-add'); await tapAt(add.cx,add.cy); await wait(800)
await p.screenshot({path:'/tmp/keys2/y1-board.png'})
// mountain = st64
const m=await pickPatch(64); await p.screenshot({path:'/tmp/keys2/y2-mountain.png'})
let a=await rect('.sh-add'); if(a) await tapAt(a.cx,a.cy)
let x=await rect('.sh-x'); if(x) await tapAt(x.cx,x.cy); await wait(400)
// palm = st65
const pm=await pickPatch(65); await p.screenshot({path:'/tmp/keys2/y3-palm.png'})
a=await rect('.sh-add'); if(a) await tapAt(a.cx,a.cy)
x=await rect('.sh-x'); if(x) await tapAt(x.cx,x.cy); await wait(400)
const done=await rect('.bld2-trayadd'); await tapAt(done.cx,done.cy); await wait(700)
// place both
for(let k=0;k<2;k++){ const st=await rect('.bld2-stack-top'); if(!st) break; const cs=await rect('.bld2-case'); await dragAt(st.cx,st.cy, cs.x+cs.w*(0.35+0.3*k), cs.y+cs.h*0.62) }
const meta=await p.evaluate(()=>document.querySelector('.bld2-meta')?.innerText.replace(/\n/g,' | '))
await p.screenshot({path:'/tmp/keys2/y4-placed.png'})
// bag
const bag=await rect('.bld2-actions button:last-child'); await tapAt(bag.cx,bag.cy); await wait(900)
await p.screenshot({path:'/tmp/keys2/y5-bag.png'})
const bagText=await p.evaluate(()=>document.querySelector('.bld2-bagged')?.innerText.replace(/\n/g,' | '))
const vb=await rect('.bld2-bagged-view'); if(vb){ await tapAt(vb.cx,vb.cy); await wait(1400) }
await p.screenshot({path:'/tmp/keys2/y6-cart.png'})
const cartText=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ').slice(0,900))
const cartHTML=await p.evaluate(()=>[...document.querySelectorAll('*')].length)
console.log(JSON.stringify({lang:{html:lang.html,dir:lang.dir,head:lang.body.slice(0,120)},mountain:m.name,palm:pm.name,meta,bagText,cartText,hash:await p.evaluate(()=>location.hash)},null,1))
await b.close()
