import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto('http://gh.local/#/models',{waitUntil:'load'}); await wait(1600)
await p.screenshot({path:'/tmp/keys/F8-bands.png'})
await p.evaluate(()=>document.querySelectorAll('.picker-row')[0]?.click()); await wait(320)
await p.screenshot({path:'/tmp/keys/F8-fade.png'})
await wait(1200); await p.screenshot({path:'/tmp/keys/F8-landed.png'})
await b.close(); console.log('ok')
