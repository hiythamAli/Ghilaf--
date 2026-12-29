import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
await p.goto('http://gh.local/#/models',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,1800))
await p.screenshot({path:'/tmp/keys/cases-new.png'})
const info=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.fd-row, .case-row, .models-item, section')].slice(0,6).map(e=>{const r=e.getBoundingClientRect(); return {cls:e.className, h:Math.round(r.height), y:Math.round(r.y)}}); return {rows, body:document.body.scrollHeight}})
console.log(JSON.stringify(info))
await b.close()
