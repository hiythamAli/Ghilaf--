import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1500)
await p.evaluate(()=>document.querySelector('.bld2-stack-add').click()); await wait(900)
const el=await p.$('.bld2-grid')
await el.screenshot({path:'/tmp/keys/tray.png'})
const names=await p.evaluate(()=>[...document.querySelectorAll('.bld2-grid button img')].map(i=>i.getAttribute('src')))
console.log(names.join('\n'))
await b.close()
