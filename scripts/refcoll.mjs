import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const d = await b.newPage(); await d.setViewport({ width: 1440, height: 900 })
const url = process.argv[2] || 'https://anzrout.com/collections/f'
const tag = process.argv[3] || 'coll'
await d.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 2000))
await d.evaluate(() => window.scrollTo(0, 780))
await new Promise(r => setTimeout(r, 900))
await d.screenshot({ path: `/tmp/ref-${tag}-1.png` })
const info = await d.evaluate(() => {
  const txt = document.body.innerText.slice(0, 1400)
  const btns = [...document.querySelectorAll('button,select,summary,a')].map(e => (e.textContent || '').trim()).filter(t => t && t.length < 30).slice(0, 40)
  return { txt, btns }
})
console.log(JSON.stringify(info))
await d.evaluate(() => window.scrollTo(0, 1500))
await new Promise(r => setTimeout(r, 900))
await d.screenshot({ path: `/tmp/ref-${tag}-2.png` })
await b.close()
