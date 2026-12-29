import fs from 'fs'
import pp from 'puppeteer-core'
const src = fs.readFileSync('src/data/stickers.ts','utf8')
const namesLine = src.match(/export const NAMES = (\[[^\]]+\])/s)[1]
const NAMES = JSON.parse(namesLine.replace(/'/g, '"'))
const files = fs.readdirSync('src/assets/stickers').filter(f=>f.endsWith('.webp'))
const num = f => Number(f.match(/st(\d+)[-._]/)?.[1] || 0)
files.sort((a,b)=>num(a)-num(b))
const html = `<html><body style="margin:0;background:#111;font:11px/1.2 sans-serif;color:#fff">
<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;padding:8px">
${files.map((f,i)=>`<div style="text-align:center"><img src="file:///workspace/ghilaf/src/assets/stickers/${f}" style="width:70px;height:70px;object-fit:contain"><div>${i}: ${NAMES[i]||'?'}</div></div>`).join('')}
</div></body></html>`
fs.writeFileSync('/tmp/names.html', html)
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:1200,height:1100,deviceScaleFactor:1})
await p.goto('file:///tmp/names.html',{waitUntil:'networkidle2'}); await new Promise(r=>setTimeout(r,1200))
await p.screenshot({path:'/tmp/names1.png',fullPage:true})
await b.close(); console.log('ok', files.length)
