import puppeteer from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms))
await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await sleep(2200)
await p.click('.bld2-tile'); await sleep(600)
await p.screenshot({path:'/tmp/CFG-pop.png'})
await p.click('.bld2-pop button'); await sleep(500)
await p.screenshot({path:'/tmp/CFG-closed.png'})
await p.click('.bld2-round[aria-label="السلة"]'); await sleep(900)
await p.screenshot({path:'/tmp/CFG-bagged.png'})
await p.goto('http://gh.local/#/cart',{waitUntil:'load'}); await sleep(1600)
await p.screenshot({path:'/tmp/CART-also-full.png',fullPage:true})
const h=await p.evaluate(()=>document.body.scrollHeight); console.log('cart height',h)
await b.close()
