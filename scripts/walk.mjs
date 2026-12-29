import pp from 'puppeteer-core'
import { readFile, mkdir, rm, writeFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await rm('/tmp/walk5',{recursive:true,force:true}); await mkdir('/tmp/walk5',{recursive:true}); await mkdir('/tmp/keys',{recursive:true})
let n=0
const shot=async()=>{ await p.screenshot({path:`/tmp/walk5/f${String(n++).padStart(4,'0')}.png`, optimizeForSpeed:true}) }
const key=async(name)=>{ await p.screenshot({path:`/tmp/keys/${name}.png`}) }
const hold=async(ms,fps=5)=>{ const k=Math.max(1,Math.round(ms/1000*fps)); for(let i=0;i<k;i++){ await shot(); await wait(1000/fps) } }
const tap=async(sel)=>p.evaluate(s=>{const e=document.querySelector(s); if(!e) return false; e.click(); return true},sel)
const cdp=await p.createCDPSession()
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
const drag=async(x1,y1,x2,y2,steps=14)=>{ await touch('touchStart',x1,y1); for(let i=1;i<=steps;i++){ await touch('touchMove',x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps); await wait(16) } await touch('touchEnd',x2,y2) }

await p.goto('http://gh.local/#/',{waitUntil:'load'}); await hold(2600)   // splash + home
await key('home')
await tap('.fd-card--cases'); await wait(1400); await hold(900); await key('cases')
await tap('.model-card, .models-item, .pm, .model-tile'); await wait(1400); await hold(700)
if (!(await p.evaluate(()=>location.hash.includes('build')))) { await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1200) }
await hold(900); await key('build')
await tap('.bld2-plus'); await wait(800); await hold(600); await key('sheet')
await tap('.bld2-grid button:nth-child(6)'); await wait(700); await hold(500)
await tap('.bld2-addp'); await wait(900); await hold(700); await key('build-patch')
await tap('.bld2-plus'); await wait(700)
await tap('.bld2-trayall'); await wait(1600); await hold(700); await key('board')
const spots=await p.evaluate(()=>[...document.querySelectorAll('.board-sticker')].map(e=>{const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}}).filter(s=>s.x>20&&s.x<370&&s.y>140&&s.y<800&&s.w>60).slice(0,2))
console.log('spots', spots.length)
for (const sp of spots){ await p.touchscreen.tap(sp.x,sp.y); await wait(500); await p.evaluate(()=>document.querySelector('.board-card .btn')?.click()); await wait(350); await p.evaluate(()=>document.querySelector('.board-card-x')?.click()); await wait(250); await shot() }
await key('board-picked')
await drag(200,560,200,360); await wait(300); await hold(500)
await tap('.board-done'); await wait(1500); await hold(700); await key('build-strip')
const thumb=await p.evaluate(()=>{const t=document.querySelector('.bld2-picked-thumb'); if(!t) return null; const r=t.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})
const stg=await p.evaluate(()=>{const s=document.querySelector('.bld2-stage'); if(!s) return null; const r=s.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height*0.35}})
if (thumb&&stg){ await drag(thumb.x,thumb.y,stg.x,stg.y); await wait(700); await hold(900) }
await key('case-dropped')
await p.evaluate(()=>window.scrollTo(0,0)); await tap('.bld2-round[aria-label="السلة"]'); await wait(900); await hold(600)
await p.goto('http://gh.local/#/cart',{waitUntil:'load'}); await wait(1200); await hold(900); await key('cart')
console.log('frames',n,'picked',spots.length)
await writeFile('/tmp/walk5/meta.json', JSON.stringify({frames:n, spots:spots.length}))
await b.close()
