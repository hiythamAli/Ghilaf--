import pp from 'puppeteer-core'
import { readFile, mkdir, rm } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const tap=async(s)=>p.evaluate(x=>{const e=document.querySelector(x); if(!e)return false; e.click(); return true},s)
await rm('/tmp/final',{recursive:true,force:true}); await mkdir('/tmp/final',{recursive:true})
// home
await p.goto('http://gh.local/#/',{waitUntil:'load'}); await wait(3200); await p.screenshot({path:'/tmp/final/home.png'})
// cases
await p.goto('http://gh.local/#/models',{waitUntil:'load'}); await wait(1800); await p.screenshot({path:'/tmp/final/cases.png'})
// builder with a patch: pick from sheet then add, then sheet again for the detail shot
await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1500)
await tap('.bld2-plus'); await wait(700); await tap('.bld2-grid button:nth-child(6)'); await wait(800)
await p.screenshot({path:'/tmp/final/sheet.png'})
await tap('.bld2-addp'); await wait(900)
await tap('.bld2-plus'); await wait(700); await tap('.bld2-grid button:nth-child(3)'); await wait(700); await tap('.bld2-addp'); await wait(900)
await p.screenshot({path:'/tmp/final/build.png'})
// add to bag then cart
await tap('.bld2-round[aria-label="السلة"]'); await wait(1000)
await p.goto('http://gh.local/#/cart',{waitUntil:'load'}); await wait(1500); await p.screenshot({path:'/tmp/final/cart.png'})
await b.close(); console.log('done')
