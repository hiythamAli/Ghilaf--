import { useState } from 'react'
import { t, useLang } from '../lib/i18n'
import { money } from '../lib/format'
import { STICKERS, NAMES, CATS, catOf, catName, priceOf } from '../data/stickers'

const PRICE = 15

export function PatchShopPage() {
  const [lang] = useLang()
  const [cat, setCat] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [acc, setAcc] = useState<string | null>(null)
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
        {CATS.map((c) => <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>{c.name}</button>)}
      </div>

      <div className="ps-grid">
        {list.map((p) => (
          <button key={p.i} onClick={() => setOpen(p.i)}><img src={p.src} alt={NAMES[p.i]} /></button>
        ))}
      </div>

      <div className="ps-bar">
        <button className="ps-pill">الكل</button>
        <span className="ps-count">{picked.length ? `${picked.length} باتش · ${money(picked.reduce((n, i) => n + priceOf(i), 0))}` : 'ما في باتشات · ٠ ₪'}</span>
        <button className="ps-done" onClick={() => { location.hash = '#/build' }}>تم</button>
      </div>

      {open !== null && (
        <div className="sh" onClick={() => setOpen(null)}>
          <div className="sh-hero">
            <div className="sh-blur" aria-hidden>
              {STICKERS.filter((_, i) => i % 3 === 0).slice(0, 15).map((src, i) => <img key={i} src={src} alt="" />)}
            </div>
            <button className="sh-nav l" aria-label="السابق" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + STICKERS.length) % STICKERS.length) }}>‹</button>
            <img className="sh-big" src={STICKERS[open]} alt={NAMES[open]} />
            <button className="sh-nav r" aria-label="التالي" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % STICKERS.length) }}>›</button>
            <div className="sh-dots"><i className="on" /><i /></div>
          </div>
          <div className="sh-card" onClick={(e) => e.stopPropagation()}>
            <span className="sh-grab" />
            <div className="sh-cat"><span className="sh-dot" />{catName(open)}<button className="sh-x" onClick={() => setOpen(null)} aria-label="إغلاق">×</button></div>
            <div className="sh-head"><h2>{NAMES[open]}</h2><b>{money(PRICE)}</b></div>
            <p className="sh-sub">{t('باتش مخملي بقصّة دايك-كت وحواف بيضاء، بيلزق على قماش الكفر وبينشال بدون أثر.', lang)}</p>
            <button className="sh-acc" onClick={() => setAcc(acc === 'd' ? null : 'd')}>{t('التفاصيل', lang)}<span>{acc === 'd' ? '−' : '+'}</span></button>
            {acc === 'd' && <p className="sh-body">{t('٤ × ٤ سم · لاصق قوي', lang)}</p>}
            <button className="sh-acc" onClick={() => setAcc(acc === 'r' ? null : 'r')}>{t('التوصيل والاسترجاع', lang)}<span>{acc === 'r' ? '−' : '+'}</span></button>
            {acc === 'r' && <p className="sh-body">{t('توصيل لكل مناطق غزة · استرجاع ٣ أيام', lang)}</p>}
            <button className="sh-add" onClick={() => { setPicked((v) => [...v, open]); setOpen(null) }}><span>{t('أضف الباتش', lang)}</span><b>{money(PRICE)}</b></button>
            <p className="sh-order">{lang === 'ar' ? `طلبك: ${picked.length} باتش · ${money(picked.reduce((n, i) => n + priceOf(i), 0))}` : `Your order: ${picked.length} ${picked.length === 1 ? 'patch' : 'patches'}, ${money(picked.reduce((n, i) => n + priceOf(i), 0))}`}</p>
            <div className="sh-strip">
              {STICKERS.map((src, i) => (
                <button key={i} className={i === open ? 'on' : ''} onClick={() => setOpen(i)}><img src={src} alt="" /></button>
              ))}
            </div>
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
        {CATS.map((c) => <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>{c.name}</button>)}
      </div>
      <div className="sd-grid">
        {list.map((p) => <a key={p.i} href="#/patches"><img src={p.src} alt={NAMES[p.i]} /></a>)}
      </div>
      {!list.length && <p className="sd-empty">ما في نتائج</p>}
    </main>
  )
}
