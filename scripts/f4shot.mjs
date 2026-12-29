import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const tap=s=>p.evaluate(x=>{const e=document.querySelector(x); if(!e)return false; e.click(); return true},s)
await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1600)
await tap('.bld2-stack-add'); await wait(800)
for (const n of [3,5,6]) { await p.evaluate(i=>document.querySelectorAll('.bld2-grid button')[i]?.click(), n); await wait(500); await p.evaluate(()=>document.querySelector('.sh-add')?.click()); await wait(400); await p.evaluate(()=>document.querySelector('.sh-x')?.click()); await wait(400) }
await p.screenshot({path:'/tmp/keys/F4-stacks.png'})
// place one patch by drag-ish: click stack then stage
await p.evaluate(()=>{const st=document.querySelector('.bld2-stack'); const r=st.getBoundingClientRect(); const s=document.querySelector('.bld2-stage'); const q=s.getBoundingClientRect();
 st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+10,clientY:r.y+10}));
 s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:q.x+q.width/2,clientY:q.y+q.height/2}));}); await wait(700)
await p.screenshot({path:'/tmp/keys/F4-placed.png'})
await b.close(); console.log('ok')
