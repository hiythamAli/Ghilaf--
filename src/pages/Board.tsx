import { useEffect, useMemo, useRef, useState } from 'react'
import { PatchSVG } from '../components/PatchArt'
import { money } from '../lib/format'
import { t, useLang } from '../lib/i18n'
import { getState, merchantLocation, saveDesign, storeNameOf } from '../lib/store'
import { getPicked, setPicked } from '../lib/picked'
import { useStore } from '../lib/store'
import { CATS } from '../data/stickers'

// لوحة الباتشات: خلفية داكنة منقّطة، ستيكرات مبعثرة كثيفة، عنوان كبير،
// أزرار دائرية فوق (بحث/ثيم/سكّر)، شريط تصنيف، وشريط سفلي فيه سعر الكفر و"تم".
// الضغط على باتش يفتح شيت تفاصيل كامل (صورة كبيرة، سهمين، نقاط، اسم، سعر، وصف، إضافة، شريط صور).

const COLS = 9
const CW = 108
const CH = 104

const rnd = (i: number, k: number) => {
  const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const spot = (i: number) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  return {
    x: 24 + col * CW + rnd(i, 1) * 22 - 11,
    y: 86 + row * CH + rnd(i, 2) * 22 - 11,
    s: 78 + rnd(i, 3) * 26,
    r: rnd(i, 4) * 26 - 13,
  }
}

export function BoardPage() {
  const [lang] = useLang()
  const s = useStore()
  const [picked, setPickedState] = useState<string[]>(getPicked)
  const [cat, setCat] = useState('all')
  const [coll, setColl] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')
  const [storeSel, setStoreSel] = useState<string[]>([]) // متاجر مفضلة مختارة (فاضي = الكل)
  const [storeOpen, setStoreOpen] = useState(false)
  const [storeView, setStoreView] = useState<'main' | 'fav'>('main')
  const toggleStore = (id: string) => setStoreSel((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))
  const favKeys = s.favStores || []
  useEffect(() => { setStoreSel((v) => v.filter((id) => favKeys.includes(id))) }, [favKeys.join(',')]) // eslint-disable-line react-hooks/exhaustive-deps
  const favStores = favKeys.map((key) => key === 'ghilaf'
    ? { key, name: 'غلاف', loc: 'فلسطين · غزة', count: s.patches.filter((x) => !x.merchantId).length }
    : (() => { const m = s.merchants.find((x) => x.id === key); return m ? { key, name: m.storeName, loc: merchantLocation(m), count: s.patches.filter((x) => x.merchantId === m.id).length } : null })(),
  ).filter(Boolean) as { key: string; name: string; loc: string; count: number }[]
  const [light, setLight] = useState(false)
  const priceMin = useMemo(() => Math.min(...s.patches.map((p) => p.price)), [s.patches])
  const priceMax = useMemo(() => Math.max(...s.patches.map((p) => p.price)), [s.patches])
  const [range, setRange] = useState<[number, number]>(() => [
    Math.min(...s.patches.map((p) => p.price)),
    Math.max(...s.patches.map((p) => p.price)),
  ])
  const [open, setOpen] = useState<string | null>(null)
  const [pan, setPan] = useState(() => ({ x: -18, y: -8 }))
  const [zoom, setZoom] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 560 ? 0.82 : 1))
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean; t: number; vx: number; vy: number; lx: number; ly: number; hist: { t: number; x: number; y: number }[] } | null>(null)
  const [intro, setIntro] = useState(true)
  const pts = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; z: number; mid: { x: number; y: number }; pan: { x: number; y: number } } | null>(null)
  const inertia = useRef<number | null>(null)
  const moved = useRef(false)

  const colorId = useMemo(() => {
    try { return sessionStorage.getItem('ghilaf.color') || '' } catch { return '' }
  }, [])
  const color = s.colors.find((c) => c.id === colorId) || s.colors[0]
  const casePrice = color?.price || 0

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: s.patches.length }
    s.patches.forEach((p) => { m[p.category] = (m[p.category] || 0) + 1 })
    return m
  }, [s.patches])

  const shown = useMemo(
    () => s.patches.filter((p) =>
      (cat === 'all' || p.category === cat) &&
      (!storeSel.length || storeSel.includes(p.merchantId || 'ghilaf')) &&
      p.price >= range[0] && p.price <= range[1] &&
      (!q || p.name.includes(q) || storeNameOf(s, p.merchantId).includes(q)),
    ),
    [s.patches, s.merchants, cat, range, q, storeSel],
  )

  const patchSum = picked.reduce((n, id) => n + (s.patches.find((p) => p.id === id)?.price || 0), 0)
  const total = casePrice + patchSum

  const save = (next: string[]) => {
    setPickedState(next); setPicked(next)
    const d = getState().design
    saveDesign({ ...d, order: next })
  }
  const toggle = (id: string) => save(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])

  const stopInertia = () => { if (inertia.current) { cancelAnimationFrame(inertia.current); inertia.current = null } }
  const onDown = (e: React.PointerEvent) => {
    stopInertia()
    moved.current = false
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()]
      pinch.current = {
        d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom,
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, pan: { x: pan.x, y: pan.y },
      }
      drag.current = null
      return
    }
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false, t: performance.now(), vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, hist: [{ t: performance.now(), x: e.clientX, y: e.clientY }] }
  }
  const onMove = (e: React.PointerEvent) => {
    if (pts.current.has(e.pointerId)) pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const pc = pinch.current
    if (pc && pts.current.size >= 2) {
      const [a, b] = [...pts.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const nz = Math.min(2.2, Math.max(0.45, (pc.z * d) / (pc.d || d)))
      const k = nz / pc.z
      // الزووم بيمسك على مكان الأصابع: النقطة اللي بين إيديك بتضل مكانها
      setPan({ x: pc.mid.x - (pc.mid.x - pc.pan.x) * k, y: pc.mid.y - (pc.mid.y - pc.pan.y) * k })
      setZoom(nz)
      moved.current = true
      if (intro) setIntro(false)
      return
    }
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 6) { d.moved = true; moved.current = true }
    if (!d.moved) return
    const now = performance.now()
    // سرعة من آخر ٨٠ مللي: المتوسط مش آخر حركة، حتى الموميمتم يطلع ناعم
    d.hist.push({ t: now, x: e.clientX, y: e.clientY })
    while (d.hist.length > 2 && now - d.hist[0].t > 80) d.hist.shift()
    const h0 = d.hist[0]
    const dt = Math.max(16, now - h0.t)
    const cap = (v: number) => Math.max(-60, Math.min(60, v))
    d.vx = cap(((e.clientX - h0.x) / dt) * 16)
    d.vy = cap(((e.clientY - h0.y) / dt) * 16)
    d.lx = e.clientX; d.ly = e.clientY; d.t = now
    if (intro) setIntro(false)
    setPan({ x: d.px + dx, y: d.py + dy })
  }
  const onUp = (e: React.PointerEvent) => {
    pts.current.delete(e.pointerId)
    if (pts.current.size < 2) pinch.current = null
    const d = drag.current
    drag.current = null
    if (d && d.moved) {
      let vx = d.vx, vy = d.vy
      const step = () => {
        vx *= 0.965; vy *= 0.965
        if (Math.abs(vx) < 0.25 && Math.abs(vy) < 0.25) { inertia.current = null; return }
        setPan((v) => ({ x: v.x + vx, y: v.y + vy }))
        inertia.current = requestAnimationFrame(step)
      }
      if (Math.abs(vx) + Math.abs(vy) > 0.8) inertia.current = requestAnimationFrame(step)
    }
    return d
  }

  const patch = open ? s.patches.find((p) => p.id === open) : null
  const patchIdx = patch ? shown.findIndex((p) => p.id === patch.id) : -1
  const step = (dir: number) => {
    if (patchIdx < 0 || !shown.length) return
    const next = shown[(patchIdx + dir + shown.length) % shown.length]
    if (next) setOpen(next.id)
  }
  const pickedCount = patch ? picked.filter((x) => x === patch.id).length : 0
  const desc = lang === 'ar'
    ? 'باتش مخملي مقصوص بدقة، الحد الأبيض بيخليه يبان على أي لون كفر. ظهره لاصق قوي بيلزق على القماش وبينشال بسهولة بدون أثر.'
    : 'Velvet die-cut patch with a white edge so it reads on any case colour. The back sticks firmly to the case fabric and peels off clean.'

  return (
    <section className={`board${light ? ' light' : ''}`}>
      <div className={`board-title${intro ? '' : ' gone'}`} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
        {t('الباتشات', lang)}
      </div>

      <div
        className="board-canvas"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="board-world" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          {shown.map((p, i) => {
            const sp = spot(i)
            const on = picked.includes(p.id)
            return (
              <button
                key={p.id}
                className={`board-sticker${on ? ' on' : ''}`}
                style={{ left: sp.x, top: sp.y, width: sp.s, height: sp.s, rotate: `${sp.r}deg` }}
                onClick={() => { if (!moved.current) setOpen(p.id) }}
                aria-label={p.name}
              >
                <PatchSVG art={p.art} className="board-sticker-art" />
                {on && <span className="board-sticker-check">✓</span>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="board-top">
        <button className="board-circle" onClick={() => setSearchOpen((v) => !v)} aria-label={t('بحث', lang)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" />
          </svg>
        </button>
        <button className="board-circle board-filterbtn" onClick={() => { setStoreView('main'); setStoreOpen(true) }} aria-label={t('فلتر المتاجر', lang)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="M4 5h16l-6.2 7.2V19l-3.6-2v-4.8L4 5z" />
          </svg>
          {storeSel.length > 0 && <span className="board-filterbadge">{storeSel.length}</span>}
        </button>
        <button className="board-circle" onClick={() => setLight((v) => !v)} aria-label={t('الثيم', lang)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="4.2" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
          </svg>
        </button>
        <button className="board-circle x" onClick={() => (location.hash = '#/build')} aria-label={t('سكّر', lang)}>
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {searchOpen && (
        <div className="board-search">
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('دور على باتش', lang)}
            aria-label={t('بحث', lang)}
          />
          <button onClick={() => { setQ(''); setSearchOpen(false) }} aria-label={t('سكّر', lang)}>×</button>
        </div>
      )}

      <div className="board-foot">
        <button className="board-filter" onClick={() => setColl(true)}>
          <span className="board-filter-dot" />
          <span>{cat === 'all' ? t('الكل', lang) : t(CATS.find((c) => c.id === cat)?.name || '', lang)}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <div className="board-bar">
          <span className="board-bar-total">
            {picked.length
              ? (lang === 'ar' ? `كفر + ${picked.length} باتش، ${money(total)}` : `Case + ${picked.length} ${picked.length === 1 ? 'patch' : 'patches'}, ${money(total)}`)
              : (lang === 'ar' ? `كفر فقط، ${money(casePrice)}` : `Case only, ${money(casePrice)}`)}
          </span>
          <button className="board-done" onClick={() => (location.hash = '#/build')}>
            {t('تم', lang)}
          </button>
        </div>
      </div>

      {coll && (
        <div className="coll" onClick={() => setColl(false)}>
          <div className="coll-card" onClick={(e) => e.stopPropagation()}>
            <div className="coll-head">
              <b>{t('المجموعة', lang)}</b>
              <button onClick={() => setColl(false)} aria-label={t('سكّر', lang)}>×</button>
            </div>
            <div className="coll-grid">
              <button className={cat === 'all' ? 'on' : ''} onClick={() => { setCat('all'); setColl(false) }}>
                <i /><span>{t('الكل', lang)}</span><b>{counts.all || 0}</b>
              </button>
              {CATS.map((c) => (
                <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => { setCat(c.id); setColl(false) }}>
                  <i /><span>{t(c.name, lang)}</span><b>{counts[c.id] || 0}</b>
                </button>
              ))}
            </div>
            <div className="board-store-actions">
              <a className="board-store-action" href="#/stores">
                <span>{lang === 'ar' ? 'تصفح المتاجر' : 'Browse stores'}</span><b>←</b>
              </a>
              <button className="board-store-action" onClick={() => { setColl(false); setStoreView('fav'); setStoreOpen(true) }}>
                <span>{lang === 'ar' ? 'المتاجر المفضلة' : 'Favorite stores'}{storeSel.length ? ` (${storeSel.length})` : ''}</span><b>♥</b>
              </button>
            </div>
            <div className="coll-price">
              <input type="range" min={priceMin} max={priceMax} value={range[0]} onChange={(e) => setRange([Math.min(Number(e.target.value), range[1]), range[1]])} aria-label={t('أقل سعر', lang)} />
              <input type="range" min={priceMin} max={priceMax} value={range[1]} onChange={(e) => setRange([range[0], Math.max(Number(e.target.value), range[0])])} aria-label={t('أعلى سعر', lang)} />
              <div className="coll-price-l"><span>{money(range[0])}</span><span>{money(range[1])}</span></div>
            </div>
          </div>
        </div>
      )}

      {storeOpen && (
        <div className="coll" onClick={() => setStoreOpen(false)}>
          <div className="coll-card" onClick={(e) => e.stopPropagation()}>
            <div className="coll-head">
              <b>{storeView === 'fav' ? (lang === 'ar' ? 'المتاجر المفضلة' : 'Favorite stores') : (lang === 'ar' ? 'المتاجر' : 'Stores')}</b>
              <button onClick={() => setStoreOpen(false)} aria-label={t('سكّر', lang)}>×</button>
            </div>
            {storeView === 'main' ? (
              <div className="board-store-actions">
                <a className="board-store-action" href="#/stores">
                  <span>{lang === 'ar' ? 'تصفح المتاجر' : 'Browse stores'}</span><b>←</b>
                </a>
                <button className="board-store-action" onClick={() => setStoreView('fav')}>
                  <span>{lang === 'ar' ? 'المتاجر المفضلة' : 'Favorite stores'}{storeSel.length ? ` (${storeSel.length})` : ''}</span><b>♥</b>
                </button>
              </div>
            ) : favStores.length === 0 ? (
              <>
                <p className="board-store-empty">{lang === 'ar' ? 'ما عندك متاجر مفضلة بعد — تصفح المتاجر واضغط القلب على اللي يعجبك، وبعدها اختر منهم هون.' : 'No favorite stores yet — browse stores and heart the ones you like, then pick from them here.'}</p>
                <a className="pd-add board-store-browse" href="#/stores"><span>{lang === 'ar' ? 'تصفح المتاجر' : 'Browse stores'}</span></a>
              </>
            ) : (
              <>
                <p className="board-store-empty">{lang === 'ar' ? 'اختر متجر أو أكثر من مفضلتك عشان تظهر ستيكراتهم على اللوحة.' : 'Pick one or more of your favorite stores to show their stickers on the board.'}</p>
                <div className="coll-grid board-fav-grid">
                  {favStores.map((f) => (
                    <button key={f.key} className={storeSel.includes(f.key) ? 'on' : ''} onClick={() => toggleStore(f.key)} aria-pressed={storeSel.includes(f.key)}>
                      <i /><span>{f.name} · {f.loc}</span><b>{f.count}</b>
                    </button>
                  ))}
                </div>
                <button className="pd-add" onClick={() => setStoreOpen(false)}>
                  <span>{lang === 'ar' ? `عرض ${shown.length} ستيكر` : `Show ${shown.length} stickers`}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {patch && (
        <div className="pd" onClick={() => setOpen(null)}>
          <div className="pd-hero">
            <button className="pd-nav l" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="السابق">‹</button>
            <PatchSVG art={patch.art} className="pd-big" />
            <button className="pd-nav r" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="التالي">›</button>
            <div className="pd-dots"><i className="on" /><i /></div>
          </div>
          <div className="pd-card" onClick={(e) => e.stopPropagation()}>
            <span className="pd-grab" />
            <div className="pd-cat">
              <span className="pd-dot" />
              {storeNameOf(s, patch.merchantId)} · {t(CATS.find((c) => c.id === patch.category)?.name || '', lang)}
              <button className="pd-x" onClick={() => setOpen(null)} aria-label={t('سكّر', lang)}>×</button>
            </div>
            <div className="pd-head">
              <h2>{t(patch.name, lang)}</h2>
              <b>{money(patch.price)}</b>
            </div>
            <p className="pd-desc">{desc}</p>
            <div className="pd-acc">{t('التفاصيل', lang)}<span>+</span></div>
            {pickedCount === 0 ? (
              <button className="pd-add" onClick={() => toggle(patch.id)}>
                <span>{t('أضف الباتش', lang)}</span>
                <b>{money(patch.price)}</b>
              </button>
            ) : (
              <div className="pd-step">
                <button onClick={() => toggle(patch.id)} aria-label="أنقص">−</button>
                <span>{pickedCount}</span>
                <button onClick={() => save([...picked, patch.id])} aria-label="زيد">+</button>
              </div>
            )}
            <p className="pd-case">
              {lang === 'ar' ? `كفرك: كفر فقط، ${money(casePrice)}` : `Your case: case only, ${money(casePrice)}`}
            </p>
            <div className="pd-strip">
              <button className="pd-stripnav" onClick={() => step(-1)} aria-label="السابق">‹</button>
              <div className="pd-striprow">
                {shown.slice(0, 24).map((p) => (
                  <button key={p.id} className={p.id === patch.id ? 'on' : ''} onClick={() => setOpen(p.id)} aria-label={p.name}>
                    <PatchSVG art={p.art} />
                  </button>
                ))}
              </div>
              <button className="pd-stripnav" onClick={() => step(1)} aria-label="التالي">›</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
