import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto('http://gh.local/#/build',{waitUntil:'load'}); await wait(1500)
await p.evaluate(()=>localStorage.setItem('ghilaf.picked', JSON.stringify(['p-coffee','p-coffee','p-cat'])))
await p.reload({waitUntil:'load'}); await wait(1400)
await p.screenshot({path:'/tmp/keys/F6-a.png'})
// open colour popover
await p.evaluate(()=>document.querySelector('.bld2-case')?.dispatchEvent(new MouseEvent('click',{bubbles:true})))
await wait(700); console.log('pop', await p.evaluate(()=>!!document.querySelector('.bld2-pop')))
await wait(700); await p.screenshot({path:'/tmp/keys/F6-pop.png'})
await b.close(); console.log('ok')
