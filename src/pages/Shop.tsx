import { useMemo, useState } from 'react'
import { patchCategories } from '../data/catalog'
import { money, norm } from '../lib/format'
import { addLine, findModel, useStore } from '../lib/store'
import { CaseArt } from '../components/CaseArt'
import { PatchSVG } from '../components/PatchArt'
import { ModelPicker } from '../components/ModelPicker'
import { navigate } from '../lib/router'

export function CasesPage() {
  const s = useStore()
  const model = findModel(s, s.modelId)
  const [picker, setPicker] = useState(false)
  return (
    <main className="page">
      <header className="page-head">
        <p className="eyebrow">الكفرات</p>
        <h1>ستة ألوان، مقاس واحد بيخصك</h1>
        <p className="lede">
          كل كفر بينزل مظبوط على موبايلك — نفس الفتحات ونفس أماكن الأزرار.
          {model ? ` بنعرض لك مقاس ${model.name}.` : ' اختار موبايلك أول عشان نعرض المقاس الصحيح.'}
        </p>
        <button className="btn ghost" onClick={() => setPicker(true)}>
          {model ? `تغيير الموبايل (${model.name})` : 'شو موبايلك؟'}
        </button>
      </header>
      <div className="case-grid">
        {s.colors.map((c) => (
          <article key={c.id} className="case-card">
            <a href={`#/p/${c.id}`} className="case-card-visual" style={{ background: c.panel }} aria-label={`كفر ${c.name}`}>
              <CaseArt color={c} layout={model?.layout || 'applePro'} placed={[]} patches={s.patches} />
            </a>
            <div className="case-card-body">
              <div>
                <h3>{c.name}</h3>
                <p className="muted small">{c.stock > 0 ? `متوفر · ${c.stock} قطعة` : 'خلص — اطلبه وبنجيبه'}</p>
              </div>
              <div className="case-card-buy">
                <span className="price">{money(c.price)}</span>
                <button
                  className="btn tiny"
                  onClick={() => addLine({
                    kind: 'case', refId: c.id, name: `كفر ${c.name}${model ? ` — ${model.name}` : ''}`,
                    price: c.price, qty: 1, modelId: model?.id, modelName: model?.name, colorHex: c.hex, patchIds: [],
                  })}
                >أضف</button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <ModelPicker open={picker} onClose={() => setPicker(false)} />
    </main>
  )
}

export function PatchesPage() {
  const s = useStore()
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const nq = norm(q)
    return s.patches.filter((p) => (!cat || p.category === cat) && (!nq || norm(p.name).includes(nq)))
  }, [s.patches, cat, q])

  return (
    <main className="page">
      <header className="page-head">
        <p className="eyebrow">الباتشات</p>
        <h1>باتشات تخيّطها على كفرك</h1>
        <p className="lede">قماش مخملي بحدود مخيطة، بتلزق أو بتتركّب مع الكفر. اختار من ٧ تصنيفات.</p>
      </header>
      <div className="toolbar">
        <div className="field">
          <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true" className="field-icon">
            <circle cx="7.8" cy="7.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="m11.8 11.8 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر على باتش" aria-label="ابحث في الباتشات" />
        </div>
        <div className="chips">
          <button className={`chip ${cat === '' ? 'on' : ''}`} onClick={() => setCat('')}>الكل</button>
          {patchCategories.map((c) => (
            <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>{c.name}</button>
          ))}
        </div>
      </div>
      <div className="patch-grid page-grid">
        {list.map((p) => (
          <article key={p.id} className="patch-card">
            <a href={`#/p/${p.id}`} className="patch-card-art" aria-label={p.name}>
              <PatchSVG art={p.art} />
            </a>
            <div className="patch-card-body">
              <h3>{p.name}</h3>
              <div className="patch-card-buy">
                <span className="price">{money(p.price)}</span>
                <button
                  className="btn tiny"
                  onClick={() => addLine({ kind: 'patch', refId: p.id, name: `باتش ${p.name}`, price: p.price, qty: 1 })}
                >أضف</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}

export function ProductPage({ id }: { id: string }) {
  const s = useStore()
  const color = s.colors.find((c) => c.id === id)
  const patch = s.patches.find((p) => p.id === id)
  const [picker, setPicker] = useState(false)
  const [added, setAdded] = useState(false)
  const model = findModel(s, s.modelId)

  if (color) {
    return (
      <main className="page product">
        <div className="product-visual" style={{ background: color.panel }}>
          <CaseArt color={color} layout={model?.layout || 'applePro'} placed={[]} patches={s.patches} />
        </div>
        <div className="product-copy">
          <p className="eyebrow">كفر</p>
          <h1>كفر {color.name}</h1>
          <p className="price big">{money(color.price)}</p>
          <p className="lede">
            كفر مخملي مطفي، حواف مرتفعة على الكاميرا، وفتحات مضبوطة على جهازك.
            تقدر تختار موبايلك وتركّب عليه باتشات قبل ما تطلب.
          </p>
          <button className="model-chip" onClick={() => setPicker(true)}>
            {model ? `موبايلك: ${model.name}` : 'شو موبايلك؟'}
            <span className="model-chip-arrow">‹</span>
          </button>
          <div className="hero-actions">
            <button
              className="btn primary"
              onClick={() => {
                addLine({
                  kind: 'case', refId: color.id, name: `كفر ${color.name}${model ? ` — ${model.name}` : ''}`,
                  price: color.price, qty: 1, modelId: model?.id, modelName: model?.name, colorHex: color.hex, patchIds: [],
                })
                setAdded(true); setTimeout(() => setAdded(false), 1800)
              }}
            >{added ? 'انضاف ✓' : 'أضف للسلة'}</button>
            <button className="btn ghost" onClick={() => navigate('/')}>ركّب باتشات</button>
          </div>
          <dl className="specs">
            <div><dt>الخامة</dt><dd>سيليكون مخملي + بولي كربونات</dd></div>
            <div><dt>الحماية</dt><dd>حواف مرتفعة ١.٢ مم</dd></div>
            <div><dt>التوصيل</dt><dd>١–٢ يوم لكل مناطق غزة</dd></div>
            <div><dt>الدفع</dt><dd>عند الاستلام</dd></div>
          </dl>
        </div>
        <ModelPicker open={picker} onClose={() => setPicker(false)} />
      </main>
    )
  }

  if (patch) {
    return (
      <main className="page product">
        <div className="product-visual patch-visual">
          <PatchSVG art={patch.art} />
        </div>
        <div className="product-copy">
          <p className="eyebrow">باتش</p>
          <h1>{patch.name}</h1>
          <p className="price big">{money(patch.price)}</p>
          <p className="lede">{patch.desc || 'باتش قماش مخملي بحدود مخيطة، بيلزق على أي كفر وبيتحمل الماء.'}</p>
          <div className="hero-actions">
            <button
              className="btn primary"
              onClick={() => { addLine({ kind: 'patch', refId: patch.id, name: `باتش ${patch.name}`, price: patch.price, qty: 1 }); setAdded(true); setTimeout(() => setAdded(false), 1800) }}
            >{added ? 'انضاف ✓' : 'أضف للسلة'}</button>
            <button className="btn ghost" onClick={() => navigate('/patches')}>كل الباتشات</button>
          </div>
          <dl className="specs">
            <div><dt>المقاس</dt><dd>{patch.size === 's' ? 'صغير ٤ سم' : patch.size === 'm' ? 'وسط ٦ سم' : 'كبير ٨ سم'}</dd></div>
            <div><dt>التركيب</dt><dd>لاصق من ورا + خياطة اختيارية</dd></div>
            <div><dt>المخزون</dt><dd>{patch.stock > 0 ? `${patch.stock} قطعة` : 'بالطلب'}</dd></div>
          </dl>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="empty"><p>ما في هالمنتج.</p><a className="btn" href="#/cases">شوف الكفرات</a></div>
    </main>
  )
}
