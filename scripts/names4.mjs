import fs from 'fs'
import pp from 'puppeteer-core'
const dir='src/assets/stickers'
const files=fs.readdirSync(dir).filter(f=>/\.webp$/.test(f))
const num=f=>Number(f.match(/st(\d+)[-._]/)?.[1]||0)
files.sort((a,b)=>num(a)-num(b))
const src=fs.readFileSync('src/data/stickers.ts','utf8')
const names=JSON.parse(src.match(/export const NAMES = (\[[^\]]*\])/)[1].replace(/'/g,'"'))
const prices=JSON.parse(src.match(/const PRICE_OF = (\[[^\]]*\])/)[1])
const dict=fs.readFileSync('src/lib/dict.ts','utf8')
const en=k=>{const m=dict.match(new RegExp('"'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'":\\s*"([^"]*)"'));return m?m[1]:'(MISSING)'}
const cells=files.map((f,i)=>`<div class="c"><img src="file:///workspace/ghilaf/${dir}/${f}"><b>${i}. ${en(names[i])}</b><i>₪${prices[i]}</i></div>`).join('')
const html=`<html><body style="background:#111;color:#fff;font-family:Arial;margin:0"><div class="g">${cells}</div>
<style>.g{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:8px}
.c{background:#1b1b1b;border-radius:8px;padding:6px;text-align:center}
.c img{width:100%;height:96px;object-fit:contain}
.c b{display:block;font-size:15px;margin-top:4px}
.c i{font-style:normal;font-size:12px;color:#aaa}</style></body></html>`
fs.writeFileSync('/tmp/names4.html',html)
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files']})
const p=await b.newPage(); await p.setViewport({width:980,height:1000,deviceScaleFactor:2})
await p.goto('file:///tmp/names4.html',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,1200))
const h=await p.evaluate(()=>document.body.scrollHeight)
await p.setViewport({width:980,height:h,deviceScaleFactor:2})
await new Promise(r=>setTimeout(r,600))
await p.screenshot({path:'/tmp/names4.png'})
console.log('height',h)
await b.close()
