import pp from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await rm('/tmp/sec4',{recursive:true,force:true}); await mkdir('/tmp/sec4',{recursive:true}); await mkdir('/tmp/keys',{recursive:true})
let n=0
const shot=async()=>{await p.screenshot({path:`/tmp/sec4/f${String(n++).padStart(4,'0')}.png`,optimizeForSpeed:true})}
const hold=async(ms,fps=5)=>{const k=Math.max(1,Math.round(ms/1000*fps)); for(let i=0;i<k;i++){await shot(); await wait(1000/fps)}}
const tap=async(sel)=>p.evaluate(s=>{const e=document.querySelector(s); if(!e)return false; e.click(); return true},sel)
const cdp=await p.createCDPSession()
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
const drag=async(x1,y1,x2,y2,steps=16)=>{await touch('touchStart',x1,y1); for(let i=1;i<=steps;i++){await touch('touchMove',x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps); await wait(16)} await touch('touchEnd',x2,y2)}
const box=async(sel)=>p.evaluate(s=>{const e=document.querySelector(s); if(!e)return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,vis:r.width>0}},sel)
// 1. pick 2 patches on the table
await p.goto('http://gh.local/#/board',{waitUntil:'load'}); await wait(1500); await hold(700)
const spots=await p.evaluate(()=>[...document.querySelectorAll('.board-sticker')].map(e=>{const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}}).filter(s=>s.x>20&&s.x<370&&s.y>140&&s.y<800&&s.w>50).slice(0,2))
for(const sp of spots){ await p.touchscreen.tap(sp.x,sp.y); await wait(500); await p.evaluate(()=>document.querySelector('.board-card .btn')?.click()); await wait(350); await p.evaluate(()=>document.querySelector('.board-card-x')?.click()); await wait(250); await shot() }
await p.screenshot({path:'/tmp/keys/b-picked.png'}); await hold(600)
await tap('.board-done'); await wait(1600); await hold(700)
await p.screenshot({path:'/tmp/keys/s-strip.png'})
// 2. drop patch 1 on case 1
let th=await box('.bld2-picked-thumb'), st=await box('.bld2-stage')
console.log('thumb1', JSON.stringify(th))
await drag(th.x,th.y,st.x,st.y*0.85); await wait(900); await hold(700)
await p.screenshot({path:'/tmp/keys/s-c1.png'})
// 3. add second case
await tap('.bld2-tile.add'); await wait(1000); await hold(700); await p.screenshot({path:'/tmp/keys/s-c2.png'})
// 4. same patch still in strip -> drag onto case 2
th=await box('.bld2-picked-thumb'); st=await box('.bld2-stage')
console.log('thumb2', JSON.stringify(th))
await drag(th.x,th.y,st.x,st.y*0.8); await wait(900); await hold(800); await p.screenshot({path:'/tmp/keys/s-c2drop.png'})
console.log(JSON.stringify(await p.evaluate(()=>({thumbs:document.querySelectorAll('.bld2-picked-thumb').length, chosen:document.querySelectorAll('.bld2-chosen').length, it:document.querySelectorAll('.bld2-it').length, cases:document.querySelectorAll('.bld2-tile:not(.add)').length}))))
await b.close()
