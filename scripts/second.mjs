import pp from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await rm('/tmp/sec',{recursive:true,force:true}); await mkdir('/tmp/sec',{recursive:true}); await mkdir('/tmp/keys',{recursive:true})
let n=0
const shot=async()=>{await p.screenshot({path:`/tmp/sec/f${String(n++).padStart(4,'0')}.png`,optimizeForSpeed:true})}
const hold=async(ms,fps=5)=>{const k=Math.max(1,Math.round(ms/1000*fps)); for(let i=0;i<k;i++){await shot(); await wait(1000/fps)}}
const tap=async(sel)=>p.evaluate(s=>{const e=document.querySelector(s); if(!e)return false; e.click(); return true},sel)
const cdp=await p.createCDPSession()
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
const drag=async(x1,y1,x2,y2,steps=14)=>{await touch('touchStart',x1,y1); for(let i=1;i<=steps;i++){await touch('touchMove',x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps); await wait(16)} await touch('touchEnd',x2,y2)}
const center=async(sel,frac=0.35)=>p.evaluate((s,f)=>{const e=document.querySelector(s); if(!e)return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height*f}},sel,frac)

await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1400)
// pick a patch from the sheet
await tap('.bld2-plus'); await wait(800)
await tap('.bld2-grid button:nth-child(6)'); await wait(700)
await tap('.bld2-addp'); await wait(900)
// drop it on case 1
let thumb=await center('.bld2-picked-thumb'); let stg=await center('.bld2-stage')
if(thumb&&stg){ await drag(thumb.x,thumb.y,stg.x,stg.y); await wait(800) }
await hold(700); await p.screenshot({path:'/tmp/keys/case1-dropped.png'})
const stillThere=await p.evaluate(()=>document.querySelectorAll('.bld2-picked-thumb').length)
// add second case
await tap('.bld2-tile.add'); await wait(900); await hold(600); await p.screenshot({path:'/tmp/keys/case2.png'})
const stg2=await center('.bld2-stage')
thumb=await center('.bld2-picked-thumb')
if(thumb&&stg2){ await drag(thumb.x,thumb.y,stg2.x,stg2.y); await wait(900) }
await hold(800); await p.screenshot({path:'/tmp/keys/case2-dropped.png'})
const after=await p.evaluate(()=>({cases:document.querySelectorAll('.bld2-tile:not(.add)').length, thumbs:document.querySelectorAll('.bld2-picked-thumb').length, onCase:document.querySelectorAll('.bld2-stage img, .bld2-stage .bld2-p').length}))
console.log(JSON.stringify({thumbsAfterFirstDrop:stillThere, after}))
await b.close()
