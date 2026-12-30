import { useState } from 'react'
import type { ReactNode } from 'react'

export type FacetState = { inStock: boolean; outStock: boolean; from: string; to: string; picks: string[] }
export const emptyFacets: FacetState = { inStock: false, outStock: false, from: '', to: '', picks: [] }

export function FacetSection({
  title, active, onReset, children,
}: { title: string; active: boolean; onReset: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <section className={`facet ${active ? 'on' : ''} ${open ? 'exp' : ''}`}>
      <div className="facet-head">
        <button className="facet-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <h3>{title}</h3>
          <span className="facet-arrow" aria-hidden="true">→</span>
        </button>
        {active && <button className="facet-reset" onClick={onReset}>مسح</button>}
      </div>
      {open && <div className="facet-body">{children}</div>}
    </section>
  )
}

export function Check({
  label, count, on, onToggle,
}: { label: string; count?: number; on: boolean; onToggle: () => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={on} onChange={onToggle} />
      <span>{label}</span>
      {count !== undefined && <span className="n">({count})</span>}
    </label>
  )
}

export function PriceRange({ from, to, setFrom, setTo, cur }: { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void; cur: string }) {
  return (
    <div className="price-range">
      <div className="price-field">
        <span>{cur}</span>
        <input inputMode="numeric" value={from} onChange={(e) => setFrom(e.target.value.replace(/[^\d]/g, ''))} placeholder="من" aria-label="أقل سعر" />
      </div>
      <div className="price-field">
        <span>{cur}</span>
        <input inputMode="numeric" value={to} onChange={(e) => setTo(e.target.value.replace(/[^\d]/g, ''))} placeholder="إلى" aria-label="أعلى سعر" />
      </div>
    </div>
  )
}

const SORTS: [string, string][] = [
  ['featured', 'المميزة'],
  ['low', 'السعر: من الأرخص'],
  ['high', 'السعر: من الأغلى'],
  ['stock', 'الأكثر توفراً'],
]

export function SortSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="sort-select">
      <span className="sort-label">ترتيب</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="ترتيب المنتجات">
        {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
    </label>
  )
}

type Accessors<T> = { price: (t: T) => number; stock: (t: T) => number; key: (t: T) => string }

export function filterBy<T>(list: T[], f: FacetState, a: Accessors<T>): T[] {
  const from = f.from === '' ? null : Number(f.from)
  const to = f.to === '' ? null : Number(f.to)
  return list.filter((t) => {
    const stock = a.stock(t)
    if ((f.inStock || f.outStock) && !((f.inStock && stock > 0) || (f.outStock && stock <= 0))) return false
    const price = a.price(t)
    if (from !== null && price < from) return false
    if (to !== null && price > to) return false
    if (f.picks.length && !f.picks.includes(a.key(t))) return false
    return true
  })
}

export function sortBy<T>(list: T[], sort: string, a: Accessors<T>): T[] {
  const out = [...list]
  if (sort === 'low') out.sort((x, y) => a.price(x) - a.price(y))
  else if (sort === 'high') out.sort((x, y) => a.price(y) - a.price(x))
  else if (sort === 'stock') out.sort((x, y) => a.stock(y) - a.stock(x))
  return out
}

export function activeCount(f: FacetState): number {
  return (f.inStock ? 1 : 0) + (f.outStock ? 1 : 0) + (f.from !== '' ? 1 : 0) + (f.to !== '' ? 1 : 0) + f.picks.length
}
