import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setViewport({width:800,height:600})
await p.goto('data:text/html,<h1>ok</h1>')
console.log(await p.evaluate(()=>document.title+'|'+document.body.innerText))
await b.close(); console.log('closed')
