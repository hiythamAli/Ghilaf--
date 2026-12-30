import { useMemo, useState } from 'react'
import { patchCategories } from '../data/catalog'
import { money, norm } from '../lib/format'
import { storeNameOf, useStore } from '../lib/store'
import { PatchSVG } from './PatchArt'
import { useChunked } from '../lib/useChunked'
import { Sheet } from './Sheet'

export function PatchSheet({
  open, onClose, picked, onToggle, max = 4,
}: {
  open: boolean
  onClose: () => void
  picked: string[]
  onToggle: (id: string) => void
  max?: number
}) {
  const s = useStore()
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [storeF, setStoreF] = useState('')

  const list = useMemo(() => {
    const nq = norm(q)
    return s.patches
      .filter((p) => (!cat || p.category === cat) && (!storeF || (p.merchantId || 'ghilaf') === storeF) && (!nq || norm(p.name).includes(nq) || norm(storeNameOf(s, p.merchantId)).includes(nq)))
      .filter((p) => p.stock > 0)
  }, [s.patches, s.merchants, cat, q, storeF])

  const { count, sentinel, hasMore } = useChunked(list.length, 48, `${cat}|${q}|${storeF}`)

  return (
    <Sheet open={open} onClose={onClose} title="باتشات" wide>
      <div className="sheet-row">
        <div className="field">
          <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true" className="field-icon">
            <circle cx="7.8" cy="7.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="m11.8 11.8 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر على باتش" aria-label="ابحث في الباتشات" />
        </div>
        <span className="picked-count">{picked.length}/{max} على الكفر</span>
      </div>
      <div className="chips">
        <button className={`chip ${cat === '' ? 'on' : ''}`} onClick={() => setCat('')}>الكل</button>
        {patchCategories.map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.name}</button>
        ))}
      </div>
      {s.merchants.length > 0 && (
        <div className="chips" aria-label="فلتر المتجر">
          <button className={`chip ${storeF === '' ? 'on' : ''}`} onClick={() => setStoreF('')}>كل المتاجر</button>
          <button className={`chip ${storeF === 'ghilaf' ? 'on' : ''}`} onClick={() => setStoreF('ghilaf')}>غلاف</button>
          {s.merchants.map((m) => (
            <button key={m.id} className={`chip ${storeF === m.id ? 'on' : ''}`} onClick={() => setStoreF(m.id)}>{m.storeName}</button>
          ))}
        </div>
      )}
      <div className="patch-grid">
        {list.slice(0, count).map((p) => {
          const on = picked.includes(p.id)
          return (
            <button key={p.id} className={`patch-tile ${on ? 'on' : ''}`} onClick={() => onToggle(p.id)} aria-pressed={on}>
              <span className="patch-tile-art">
                <PatchSVG art={p.art} />
              </span>
              <span className="patch-tile-name">{p.name}</span>
              <span className="patch-tile-store">{storeNameOf(s, p.merchantId)}</span>
              <span className="patch-tile-price">{money(p.price)}</span>
              {on && <span className="patch-tile-check">✓</span>}
            </button>
          )
        })}
        {hasMore && <span ref={sentinel} aria-hidden="true" style={{ display: 'block', height: 1 }} />}
      </div>
      <div className="sheet-foot">
        <button className="btn" onClick={onClose}>تم — شوف الكفر</button>
      </div>
    </Sheet>
  )
}
