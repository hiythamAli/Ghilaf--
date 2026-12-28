import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--font-render-hinting=none']})
const p = await b.newPage(); await p.setViewport({width:1440,height:1000})
await p.goto('http://localhost:8099/#/', {waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,1500))
await p.screenshot({path:'/tmp/shots2/hero2.png'})
// add 4 patches by clicking patch buttons in the sheet
const added = await p.evaluate(()=>{
  const btns=[...document.querySelectorAll('button')].filter(b=>b.querySelector('svg')&&/patch|باتش/i.test(b.getAttribute('aria-label')||b.textContent||''))
  btns.slice(0,4).forEach(b=>b.click()); return btns.length })
await new Promise(r=>setTimeout(r,1200))
await p.screenshot({path:'/tmp/shots2/builder2.png'})
await b.close()
