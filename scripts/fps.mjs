import pp from 'puppeteer-core'
import { readFile } from 'fs/promises'
import { extname, join } from 'path'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=1']})
const p=await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
await p.setRequestInterception(true)
p.on('request',async(req)=>{let path=new URL(req.url()).pathname; if(!extname(path))path='/index.html'; try{req.respond({status:200,contentType:types[extname(path)]||'application/octet-stream',body:await readFile(join('dist',path))})}catch{req.respond({status:404,body:'nf'})}})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
await p.goto('http://gh.local/#/',{waitUntil:'load'}); await wait(2500)
const cdp=await p.createCDPSession()
const ts=[]
cdp.on('Page.screencastFrame', async (f)=>{ ts.push(Date.now()); try{ await cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}) }catch{} })
await cdp.send('Page.startScreencast',{format:'jpeg',quality:40,everyNthFrame:1,maxWidth:390,maxHeight:844})
await wait(600)
const t0=Date.now()
// trigger the 4 home state transitions (hero panel colour swap), as a user scroll/tap would
await p.evaluate(()=>{ document.querySelector('.fd')?.classList.add('in'); window.dispatchEvent(new Event('gh-mood')) })
await wait(3000)
await cdp.send('Page.stopScreencast')
const deltas=ts.slice(1).map((t,i)=>t-ts[i]).filter(d=>d>0&&d<500)
const avg=deltas.reduce((a,b)=>a+b,0)/deltas.length
const sorted=[...deltas].sort((a,b)=>a-b)
console.log(JSON.stringify({frames:ts.length, secs:((ts[ts.length-1]-ts[0])/1000).toFixed(2), avgMs:+avg.toFixed(1), fps:+(1000/avg).toFixed(1), p95Ms:sorted[Math.floor(sorted.length*0.95)], maxMs:sorted[sorted.length-1], drops:deltas.filter(d=>d>25).length}))
await b.close()
