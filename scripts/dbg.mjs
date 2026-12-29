import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
await p.goto('http://gh.local/#/board',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,1500))
const info=await p.evaluate(()=>{const els=[...document.querySelectorAll('.board-sticker')]; return {n:els.length, first: els.slice(0,4).map(e=>{const r=e.getBoundingClientRect(); return [Math.round(r.x),Math.round(r.y),Math.round(r.width)]}), vw:innerWidth, vh:innerHeight}})
console.log(JSON.stringify(info))
await p.evaluate(()=>{const e=document.querySelector('.board-sticker'); if(e) e.click()}); await new Promise(r=>setTimeout(r,400))
const card=await p.evaluate(()=>!!document.querySelector('.board-card'))
console.log('card open', card)
if(card){ await p.evaluate(()=>document.querySelector('.board-card .btn').click()); await new Promise(r=>setTimeout(r,300)) }
console.log('picked', await p.evaluate(()=>localStorage.getItem('ghilaf.picked')))
await b.close()
