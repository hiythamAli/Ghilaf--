import { useState } from 'react'
import { money } from '../lib/format'

const STICKERS = Object.entries(import.meta.glob('../assets/stickers/*.png', { eager: true, import: 'default' }))
  .sort((a, b) => Number(a[0].match(/st(\d+)/)?.[1] || 0) - Number(b[0].match(/st(\d+)/)?.[1] || 0))
  .map(([, v]) => v as string)
export const NAMES = ['صقر', 'زيتون', 'بطيخ', 'فنجان قهوة', 'كاسيت', 'برق', 'عقرب', 'رمّان', 'صبار', 'حمامة', 'قط', 'هيدفون', 'كرة قدم', 'قفاز ملاكمة', 'وردة', 'حية', 'هلال ونجمة', 'أسطوانة', 'كاميرا', 'زهر', 'لهب', 'تاج', 'ألماسة', 'فراشة', 'نظارة', 'سلسلة', 'صدفة', 'برتقالة', 'خميسة', 'سكات']
export const CATS = ['رياضة', 'شارات', 'حيوانات', 'أكل', 'موسيقى', 'رموز']
export const catOf = (i: number) => CATS[i % CATS.length]
const PRICE = 15

export function PatchShopPage() {
  const [cat, setCat] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [qty, setQty] = useState(1)
  const list = STICKERS.map((src, i) => ({ src, i })).filter((p) => !cat || catOf(p.i) === cat)

  return (
    <main className="ps">
      <div className="ps-top">
        <a className="ps-round" href="#/search" aria-label="بحث">⌕</a>
        <span className="ps-round">+</span>
        <a className="ps-round" href="#/" aria-label="إغلاق">×</a>
      </div>
      <h1 className="ps-title">الباتشات</h1>
      <p className="ps-sub">قرّب بإصبعك، واضغط باتش تشوف تفاصيله.</p>

      <div className="ps-chips">
        <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>الكل</button>
        {CATS.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      <div className="ps-grid">
        {list.map((p) => (
          <button key={p.i} onClick={() => setOpen(p.i)}><img src={p.src} alt={NAMES[p.i]} /></button>
        ))}
      </div>

      <div className="ps-bar">
        <button className="ps-pill">الكل</button>
        <span className="ps-count">{picked.length ? `${picked.length} باتش · ${money(picked.length * PRICE)}` : 'ما في باتشات · ٠ ₪'}</span>
        <button className="ps-done" onClick={() => { location.hash = '#/build' }}>تم</button>
      </div>

      {open !== null && (
        <div className="ps-sheet" onClick={() => setOpen(null)}>
          <div className="ps-sheet-in" onClick={(e) => e.stopPropagation()}>
            <button className="ps-x" onClick={() => setOpen(null)} aria-label="إغلاق">×</button>
            <img className="ps-big" src={STICKERS[open]} alt={NAMES[open]} />
            <div className="ps-qty">
              <button onClick={() => setQty((v) => Math.max(1, v - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((v) => v + 1)}>+</button>
            </div>
            <p className="ps-order">طلبك: {qty} باتش · {money(qty * PRICE)}</p>
            <div className="ps-strip">
              <button onClick={() => { setOpen((open - 1 + STICKERS.length) % STICKERS.length); setQty(1) }} aria-label="السابق">‹</button>
              <div className="ps-thumbs">
                {STICKERS.map((src, i) => (
                  <button key={i} className={i === open ? 'on' : ''} onClick={() => { setOpen(i); setQty(1) }}><img src={src} alt="" /></button>
                ))}
              </div>
              <button onClick={() => { setOpen((open + 1) % STICKERS.length); setQty(1) }} aria-label="التالي">›</button>
            </div>
            <p className="ps-cat">• {catOf(open)}</p>
            <h2>{NAMES[open]}</h2>
            <p className="ps-price">{money(PRICE)}</p>
            <p className="ps-desc">باتش مخملي بقصّة دايك-كت وحواف بيضاء، بيلزق على قماش الكفر وبينشال بدون أثر.</p>
            <div className="ps-rows">
              <div><b>التفاصيل</b><span>٤ × ٤ سم · لاصق قوي</span></div>
              <div><b>التوصيل والاسترجاع</b><span>توصيل لكل مناطق غزة · استرجاع ٣ أيام</span></div>
            </div>
            <button className="ps-add" onClick={() => { setPicked((v) => [...v, ...Array(qty).fill(open)]); setOpen(null); setQty(1) }}>أضف باتش — {money(qty * PRICE)}</button>
          </div>
        </div>
      )}
    </main>
  )
}

export function SearchDark() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const list = STICKERS.map((src, i) => ({ src, i })).filter((p) => (!cat || catOf(p.i) === cat) && (!q || NAMES[p.i].includes(q)))
  return (
    <main className="sd">
      <div className="sd-head">
        <a href="#/patches" aria-label="رجوع">‹</a>
        <b>بحث</b>
      </div>
      <input className="sd-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر على باتش" autoFocus />
      <div className="sd-chips">
        <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>الكل</button>
        {CATS.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="sd-grid">
        {list.map((p) => <a key={p.i} href="#/patches"><img src={p.src} alt={NAMES[p.i]} /></a>)}
      </div>
      {!list.length && <p className="sd-empty">ما في نتائج</p>}
    </main>
  )
}
