import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
const cdp=await p.createCDPSession()
await cdp.send('Network.enable')
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
let bytes=0, reqs=0, biggest=[]
p.on('response', async (r)=>{ try { const len = Number(r.headers()['content-length']||0); bytes+=len; reqs++; biggest.push([len, r.url().split('/').pop().slice(0,40)]) } catch {} })
const t0=Date.now()
await p.goto('http://gh.local/#/',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,3000))
const homeMs=Date.now()-t0
biggest.sort((a,b)=>b[0]-a[0])
console.log(JSON.stringify({home:'#/', requests:reqs, totalKB:Math.round(bytes/1024), loadMs:homeMs, top:biggest.slice(0,5)}))
await b.close()
