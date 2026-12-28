import { useMemo, useState } from 'react'
import { brands } from '../data/catalog'
import { norm } from '../lib/format'
import { selectModel, useStore } from '../lib/store'
import { Sheet } from './Sheet'

export function searchModels(models: ReturnType<typeof useStore>['models'], q: string, brandId: string) {
  const nq = norm(q)
  const brandOf = (id: string) => brands.find((b) => b.id === id)
  return models
    .filter((m) => !brandId || m.brand === brandId)
    .map((m) => {
      const b = brandOf(m.brand)
      const hay = norm([m.name, b?.name, b?.nameAr, ...(b?.aka || []), ...(m.aka || [])].join(' '))
      const nameN = norm(m.name)
      let score = 0
      if (!nq) score = 1
      else if (nameN.startsWith(nq)) score = 100
      else if (nameN.includes(nq)) score = 60
      else if (hay.includes(nq)) score = 30
      return { m, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.m)
}

export function ModelPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore()
  const [q, setQ] = useState('')
  const [brandId, setBrandId] = useState('')
  const list = useMemo(() => searchModels(s.models, q, brandId).slice(0, 60), [s.models, q, brandId])

  return (
    <Sheet open={open} onClose={onClose} title="شو موبايلك؟">
      <p className="muted small">اكتب اسم موبايلك أو الماركة. عندنا كفرات لكل الأجهزة — بس بنعرض اللي بيخصك.</p>
      <div className="field">
        <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true" className="field-icon">
          <circle cx="7.8" cy="7.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="m11.8 11.8 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="مثلاً: آيفون 13، A15، Redmi Note 12"
          aria-label="ابحث عن موبايلك"
          autoFocus
        />
      </div>
      <div className="chips">
        <button className={`chip ${brandId === '' ? 'on' : ''}`} onClick={() => setBrandId('')}>الكل</button>
        {brands.map((b) => (
          <button key={b.id} className={`chip ${brandId === b.id ? 'on' : ''}`} onClick={() => setBrandId(b.id)}>{b.nameAr}</button>
        ))}
      </div>
      <div className="model-list">
        {list.map((m) => {
          const b = brands.find((x) => x.id === m.brand)
          return (
            <button
              key={m.id}
              className={`model-row ${s.modelId === m.id ? 'on' : ''}`}
              onClick={() => { selectModel(m.id); onClose() }}
            >
              <span>{m.name}</span>
              <small>{b?.nameAr}</small>
            </button>
          )
        })}
        {list.length === 0 && (
          <div className="empty">
            <p>ما لقينا هالموبايل عندنا.</p>
            <p className="muted small">اطلبه من التاجر وبنجيبه لك — كل أجهزة السوق متوفرة بالطلب.</p>
          </div>
        )}
      </div>
    </Sheet>
  )
}
