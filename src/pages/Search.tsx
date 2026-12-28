import { useMemo, useState } from 'react'
import { brands } from '../data/catalog'
import { money, norm } from '../lib/format'
import { addLine, findModel, selectModel, useStore } from '../lib/store'
import { searchModels } from '../components/ModelPicker'
import { CaseArt } from '../components/CaseArt'

export function SearchPage() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [brandId, setBrandId] = useState('')
  const model = findModel(s, s.modelId)
  const results = useMemo(() => searchModels(s.models, q, brandId).slice(0, 40), [s.models, q, brandId])

  return (
    <main className="page">
      <header className="page-head">
        <p className="eyebrow">شو موبايلك؟</p>
        <h1>ابحث عن جهازك</h1>
        <p className="lede">
          عندنا مقاسات لكل الأجهزة — آيفون، سامسونج، شاومي، هواوي، أوبو، ريلمي، إنفينكس، تكنو وغيرها.
          بنعرض بس اللي بيخص جهازك، مشان الصفحة تضل خفيفة وتفتح بسرعة على النت الضعيف.
        </p>
      </header>

      <div className="field big">
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" className="field-icon">
          <circle cx="7.8" cy="7.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="m11.8 11.8 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="آيفون 13، A15، Redmi Note 12…" aria-label="ابحث عن موبايلك" autoFocus />
      </div>
      <div className="chips">
        <button className={`chip ${brandId === '' ? 'on' : ''}`} onClick={() => setBrandId('')}>كل الماركات</button>
        {brands.map((b) => (
          <button key={b.id} className={`chip ${brandId === b.id ? 'on' : ''}`} onClick={() => setBrandId(b.id)}>{b.nameAr}</button>
        ))}
      </div>

      <div className="model-list page-list">
        {results.map((m) => {
          const b = brands.find((x) => x.id === m.brand)
          const on = s.modelId === m.id
          return (
            <button key={m.id} className={`model-row ${on ? 'on' : ''}`} onClick={() => selectModel(on ? null : m.id)}>
              <span>{m.name}</span>
              <small>{b?.nameAr}</small>
              {on && <em className="tag">مختار</em>}
            </button>
          )
        })}
        {!results.length && (
          <div className="empty">
            <p>ما لقينا «{q}».</p>
            <p className="muted small">كل أجهزة السوق بتتوفر بالطلب — ابعتلنا اسم جهازك على الواتساب وبنجيبه.</p>
          </div>
        )}
      </div>

      {model && (
        <section className="found">
          <h2>الكفرات المتوفرة لمقاس {model.name}</h2>
          <div className="case-grid tight">
            {s.colors.map((c) => (
              <article key={c.id} className="case-card">
                <a href={`#/p/${c.id}`} className="case-card-visual" style={{ background: c.panel }}>
                  <CaseArt color={c} layout={model.layout} placed={[]} patches={s.patches} />
                </a>
                <div className="case-card-body">
                  <div><h3>{c.name}</h3><p className="muted small">{money(c.price)}</p></div>
                  <button className="btn tiny" onClick={() => addLine({ kind: 'case', refId: c.id, name: `كفر ${c.name} — ${model.name}`, price: c.price, qty: 1, modelId: model.id, modelName: model.name, colorHex: c.hex, patchIds: [] })}>أضف</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export function normQuery(s: string) { return norm(s) }
