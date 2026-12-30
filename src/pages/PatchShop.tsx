import { useRef, useState } from 'react'
import { t, useLang } from '../lib/i18n'
import { money } from '../lib/format'
import { STICKERS, NAMES, CATS, catOf, catName, priceOf } from '../data/stickers'
import { getPicked, setPicked } from '../lib/picked'
import { addLine } from '../lib/store'
import { useChunked } from '../lib/useChunked'

const PRICE = 15

export function PatchShopPage() {
  const [lang] = useLang()
  const [cat, setCat] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const [picked, setPickedLocal] = useState<number[]>(() => getPicked().map((id) => Number(String(id).replace('p-', '')) - 1).filter((n) => n >= 0))
  const [added, setAdded] = useState<Record<number, number>>({})
  const addOne = (i: number) => { setPicked([...getPicked(), `p-${i + 1}`]); setPickedLocal((v) => [...v, i]); setAdded((a) => ({ ...a, [i]: (a[i] || 0) + 1 })) }
  const removeOne = (i: number) => { const ids = getPicked(); const k = ids.lastIndexOf(`p-${i + 1}`); if (k >= 0) { ids.splice(k, 1); setPicked(ids) } setPickedLocal((v) => { const c = [...v]; const j = c.lastIndexOf(i); if (j >= 0) c.splice(j, 1); return c }); setAdded((a) => ({ ...a, [i]: Math.max(0, (a[i] || 0) - 1) })) }
  const [acc, setAcc] = useState<string | null>(null)
  const [light, setLight] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const [coll, setColl] = useState(false)
  const [range, setRange] = useState<[number, number]>([0, 60])
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [touched, setTouched] = useState(false)
  const strip = useChunked(STICKERS.length, 40, open === null ? '' : 'open')
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const moved = useRef(false)
  const bDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; moved.current = false }
  const bMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) { moved.current = true; setTouched(true) }
    setPan({ x: d.px + dx, y: d.py + dy })
  }
  const bUp = () => { drag.current = null }
  const bWheel = (e: React.WheelEvent) => { setTouched(true); setZoom((z) => Math.max(0.55, Math.min(1.9, z - e.deltaY * 0.0012))) }
  const scatter = (n: number) => { const c = n % 9, r = Math.floor(n / 9) % 13; return { x: 1 + c * 11 + ((n * 7) % 4), y: 1 + r * 7.6 + ((n * 11) % 3), w: 40 + ((n * 13) % 20), r: ((n * 29) % 24) - 12 } }
  const cells = Array.from({ length: 117 }, (_, k) => ({ src: STICKERS[k % STICKERS.length], i: k % STICKERS.length, k })).filter((p) => !cat || catOf(p.i) === cat)

  return (
    <main className={`ps${light ? ' lit' : ''}`}>
      <div className="ps-board" onPointerDown={bDown} onPointerMove={bMove} onPointerUp={bUp} onPointerCancel={bUp} onWheel={bWheel}>
        <div className="ps-canvas" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          {cells.map((p, n) => {
            const sc = scatter(n)
            return (
              <button key={p.i} className="ps-pin" style={{ left: `${sc.x}%`, top: `${sc.y}%`, width: sc.w, transform: `rotate(${sc.r}deg)` }}
                onClick={(e) => { e.stopPropagation(); if (!moved.current) setOpen(p.i) }}>
                <img src={p.src} alt={NAMES[p.i]} loading="lazy" decoding="async" draggable={false} />
              </button>
            )
          })}
          <div className={`ps-mid${touched ? ' is-gone' : ''}`}>
            <span className="ps-feature" aria-hidden="true"><img src={STICKERS[0]} alt="" /></span>
            <span className="ps-badge" aria-hidden="true"><b>{STICKERS.length}</b><i>{t('باتش', lang)}</i></span>
            <h1 className="ps-title">الباتشات</h1>
            <p className="ps-sub">{t('اسحب لتنظر حولك، وقرّب بإصبعك. اضغط باتش تشوف تفاصيله.', lang)}</p>
          </div>
        </div>
        <div className="ps-top">
          <a className="ps-round" href="#/search" aria-label="بحث">⌕</a>
          <button className="ps-round" onClick={() => setLight((v) => !v)} aria-label="إضاءة">☀</button>
          <a className="ps-round" href="#/" aria-label="إغلاق">×</a>
        </div>
      </div>

      <div className="ps-catbar">
        <span className="ps-catdot" />
        <span>{cat ? (CATS.find((c) => c.id === cat)?.name || cat) : t('الكل', lang)}</span>
        <button className="ps-catmenu" onClick={() => setColl(true)} aria-label="التصنيفات">☰</button>
      </div>
      {coll && (
        <div className="ps-coll" onClick={() => setColl(false)}>
          <div className="ps-coll-in" onClick={(e) => e.stopPropagation()}>
            <div className="ps-coll-head">
              <h2>{t('المجموعة', lang)}</h2>
              <button className="ps-coll-x" onClick={() => setColl(false)} aria-label={t('إغلاق', lang)}>×</button>
            </div>
            <div className="ps-coll-list">
              <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>
                <i className="ps-radio" /><span>{t('الكل', lang)}</span><b>{STICKERS.length}</b>
              </button>
              {CATS.map((c) => {
                const n = STICKERS.filter((_, i2) => catOf(i2) === c.id).length
                return (
                  <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>
                    <i className="ps-radio" /><span>{c.name}</span><b>{n}</b>
                  </button>
                )
              })}
            </div>
            <div className="ps-coll-price">
              <div className="ps-coll-top"><span>{t('السعر', lang)}</span><b>{money(range[0])} – {money(range[1])}</b></div>
              <div className="ps-track">
                <span className="ps-track-fill" style={{ left: `${(range[0] / 60) * 100}%`, right: `${100 - (range[1] / 60) * 100}%` }} />
                <input type="range" min={0} max={60} value={range[0]} onChange={(e) => setRange([Math.min(Number(e.target.value), range[1] - 5), range[1]])} aria-label={t('أقل سعر', lang)} />
                <input type="range" min={0} max={60} value={range[1]} onChange={(e) => setRange([range[0], Math.max(Number(e.target.value), range[0] + 5)])} aria-label={t('أعلى سعر', lang)} />
              </div>
            </div>
            <button className="ps-coll-done" onClick={() => setColl(false)}>{t('تم', lang)}</button>
          </div>
        </div>
      )}

      {catOpen && (
        <div className="ps-cats">
          <button className={!cat ? 'on' : ''} onClick={() => { setCat(''); setCatOpen(false) }}>{t('الكل', lang)}</button>
          {CATS.map((c) => <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => { setCat(c.id); setCatOpen(false) }}>{c.name}</button>)}
        </div>
      )}

      <div className="ps-bar">
        <span className="ps-count">{picked.length ? (lang === 'ar' ? `${picked.length} باتش، ${money(picked.reduce((n, i) => n + priceOf(i), 0))}` : `${picked.length} ${picked.length === 1 ? 'patch' : 'patches'}, ${money(picked.reduce((n, i) => n + priceOf(i), 0))}`) : (lang === 'ar' ? 'ما في باتشات، ٠ ₪' : 'No patches yet, ₪0')}</span>
        <button
          className="ps-done"
          onClick={() => {
            // متجر الباتشات: «تم» بتحط الباتشات بالسلة، كل باتش سطر لحاله
            const ids = getPicked()
            const counts = new Map<string, number>()
            ids.forEach((id) => { const k = Number(String(id).replace('p-', '')) - 1; const src = STICKERS[k]; if (src) counts.set(src, (counts.get(src) || 0) + 1) })
            counts.forEach((qty, src) => {
              const k = STICKERS.indexOf(src)
              const nm = k >= 0 ? t(NAMES[k], lang) : t('باتش', lang)
              addLine({ kind: 'patch', refId: src, name: nm, price: k >= 0 ? priceOf(k) : PRICE, qty, patchNames: [nm], patchSrcs: [src] })
            })
            setPicked([])
            setPickedLocal([])
            location.hash = '#/cart'
          }}
        >{t('تم', lang)}</button>
      </div>

      {open !== null && (
        <div className="sh" onClick={() => setOpen(null)}>
          <div className="sh-hero">
            <div className="sh-blur" aria-hidden>
              {STICKERS.filter((_, i) => i % 3 === 0).slice(0, 15).map((src, i) => <img key={i} src={src} alt="" loading="lazy" decoding="async" />)}
            </div>
            <button className="sh-nav l" aria-label="السابق" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + STICKERS.length) % STICKERS.length) }}>‹</button>
            <img className="sh-big" src={STICKERS[open]} alt={NAMES[open]} decoding="async" />
            <button className="sh-nav r" aria-label="التالي" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % STICKERS.length) }}>›</button>
            <div className="sh-dots"><i className="on" /><i /></div>
          </div>
          <div className="sh-card" onClick={(e) => e.stopPropagation()}>
            <span className="sh-grab" />
            <div className="sh-cat"><span className="sh-dot" />{t(catName(open), lang)}<button className="sh-x" onClick={() => setOpen(null)} aria-label="إغلاق">×</button></div>
            <div className="sh-head"><h2>{t(NAMES[open], lang)}</h2><b>{money(PRICE)}</b></div>
            <p className="sh-sub">{t('باتش مخملي بقصّة دايك-كت وحواف بيضاء، بيلزق على قماش الكفر وبينشال بدون أثر.', lang)}</p>
            <button className="sh-acc" onClick={() => setAcc(acc === 'd' ? null : 'd')}>{t('التفاصيل', lang)}<span>{acc === 'd' ? '−' : '+'}</span></button>
            {acc === 'd' && <p className="sh-body">{t('٤ × ٤ سم · لاصق قوي', lang)}</p>}
            <button className="sh-acc" onClick={() => setAcc(acc === 'r' ? null : 'r')}>{t('التوصيل والاسترجاع', lang)}<span>{acc === 'r' ? '−' : '+'}</span></button>
            {acc === 'r' && <p className="sh-body">{t('توصيل لكل مناطق غزة', lang)}</p>}
            {(added[open] || 0) > 0 ? (
              <div className="sh-step">
                <button onClick={() => removeOne(open)} aria-label="-">−</button>
                <span>{added[open]}</span>
                <button onClick={() => addOne(open)} aria-label="+">+</button>
              </div>
            ) : (
              <button className="sh-add" onClick={() => addOne(open)}><span>{t('أضف الباتش', lang)}</span><b>{money(PRICE)}</b></button>
            )}
            <p className="sh-order">{lang === 'ar' ? `طلبك: ${picked.length} باتش · ${money(picked.reduce((n, i) => n + priceOf(i), 0))}` : `Your order: ${picked.length} ${picked.length === 1 ? 'patch' : 'patches'}, ${money(picked.reduce((n, i) => n + priceOf(i), 0))}`}</p>
            <div className="sh-strip">
              {STICKERS.slice(0, strip.count).map((src, i) => (
                <button key={i} className={i === open ? 'on' : ''} onClick={() => setOpen(i)}><img src={src} alt="" loading="lazy" decoding="async" /></button>
              ))}
              {strip.hasMore && <span ref={strip.sentinel} aria-hidden="true" style={{ flex: '0 0 1px' }} />}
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
  const { count, sentinel, hasMore } = useChunked(list.length, 60, `${cat}|${q}`)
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
        {list.slice(0, count).map((p) => <a key={p.i} href="#/patches"><img src={p.src} alt={NAMES[p.i]} loading="lazy" decoding="async" /></a>)}
        {hasMore && <span ref={sentinel} aria-hidden="true" style={{ display: 'block', height: 1 }} />}
      </div>
      {!list.length && <p className="sd-empty">ما في نتائج</p>}
    </main>
  )
}
