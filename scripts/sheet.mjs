import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const tap=async(s)=>p.evaluate(x=>{const e=document.querySelector(x); if(!e)return false; e.click(); return true},s)
await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1500)
await tap('.bld2-plus'); await wait(800)
await tap('.bld2-grid button:nth-child(6)'); await wait(900)
await p.screenshot({path:'/tmp/keys/sheet-new.png'})
await tap('.sh-acc'); await wait(500)
await p.screenshot({path:'/tmp/keys/sheet-acc.png'})
await b.close(); console.log('ok')
