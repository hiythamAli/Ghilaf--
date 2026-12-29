import { useMemo, useState } from 'react'
import { patchCategories, store } from '../data/catalog'
import { money, norm } from '../lib/format'
import { addLine, findModel, selectModel, useStore } from '../lib/store'
import { CasePhoto } from '../components/CasePhoto'
import { PatchSVG } from '../components/PatchArt'
import skPalestine from '../assets/sketch-palestine.webp'
import skArabic from '../assets/sketch-arabic.webp'
import skCoffee from '../assets/sketch-coffee.webp'
import skSport from '../assets/sketch-sport.webp'
import skCars from '../assets/sketch-cars.webp'
import skGym from '../assets/sketch-gym.webp'
import skLife from '../assets/sketch-life.webp'

const SKETCH: Record<string, string> = {
  palestine: skPalestine,
  arabic: skArabic,
  coffee: skCoffee,
  sport: skSport,
  cars: skCars,
  gym: skGym,
  life: skLife,
}
import { ModelPicker } from '../components/ModelPicker'
import { navigate } from '../lib/router'
import type { ReactNode } from 'react'
import { FacetSection, Check, PriceRange, SortSelect, filterBy, sortBy, activeCount, emptyFacets } from '../components/Facets'
import type { FacetState } from '../components/Facets'
const MAGSAFE_EXTRA = 10

import casesHero from '../assets/cases-band.webp'
import patchesHero from '../assets/landing-patches.webp'

// هيرو غامق full-bleed متل صفحات الكولكشن بالأصل
function CollectionHero({ title, sub, img, wide }: { title: string; sub: string; img: string; wide?: boolean }) {
  return (
    <section className={`coll-hero ${wide ? 'coll-hero-wide' : ''}`}>
      <img className="coll-hero-img" src={img} alt="" />
      <div className="coll-hero-inner">
        <h1 className="coll-hero-title">{title}</h1>
      </div>
      <p className="coll-hero-sub">{sub}</p>
    </section>
  )
}

function FacetsAside({
  f, open, setOpen, groups,
}: {
  f: FacetState
  open: boolean
  setOpen: (v: boolean) => void
  groups: { title: string; active: boolean; onReset: () => void; body: ReactNode }[]
}) {
  return (
    <>
      <aside className={`facets ${open ? 'open' : ''}`}>
        {groups.map((g) => (
          <FacetSection key={g.title} title={g.title} active={g.active} onReset={g.onReset}>
            {g.body}
          </FacetSection>
        ))}
      </aside>
      {open && <button className="facet-backdrop" aria-label="سكّر الفلاتر" onClick={() => setOpen(false)} />}
    </>
  )
}

function CollBar({
  sort, setSort, open, setOpen, count, activeTotal,
}: {
  sort: string; setSort: (v: string) => void; open: boolean; setOpen: (v: boolean) => void; count: number; activeTotal: number
}) {
  return (
    <>
      <div className="coll-bar">
        <SortSelect value={sort} onChange={setSort} />
        <div className="coll-bar-right">
          <button className={`btn ghost filter-toggle ${activeTotal ? 'on' : ''}`} onClick={() => setOpen(!open)}>
            تصفية{activeTotal ? ` (${activeTotal})` : ''}
          </button>
          <div className="density" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="17" height="17"><g fill="currentColor"><rect x="1" y="2" width="7" height="7" rx="1" /><rect x="12" y="2" width="7" height="7" rx="1" /><rect x="1" y="11" width="7" height="7" rx="1" /><rect x="12" y="11" width="7" height="7" rx="1" /></g></svg>
            <svg viewBox="0 0 20 20" width="17" height="17"><g fill="currentColor"><rect x="1" y="2" width="4.5" height="7" rx="1" /><rect x="7.7" y="2" width="4.5" height="7" rx="1" /><rect x="14.5" y="2" width="4.5" height="7" rx="1" /><rect x="1" y="11" width="4.5" height="7" rx="1" /><rect x="7.7" y="11" width="4.5" height="7" rx="1" /><rect x="14.5" y="11" width="4.5" height="7" rx="1" /></g></svg>
            <svg viewBox="0 0 20 20" width="17" height="17"><g fill="currentColor"><rect x="1" y="2" width="3" height="7" rx=".8" /><rect x="6" y="2" width="3" height="7" rx=".8" /><rect x="11" y="2" width="3" height="7" rx=".8" /><rect x="16" y="2" width="3" height="7" rx=".8" /><rect x="1" y="11" width="3" height="7" rx=".8" /><rect x="6" y="11" width="3" height="7" rx=".8" /><rect x="11" y="11" width="3" height="7" rx=".8" /><rect x="16" y="11" width="3" height="7" rx=".8" /></g></svg>
          </div>
        </div>
      </div>
      <p className="coll-count">{count === 0 ? 'ما في نتائج' : `${count} ${count === 1 ? 'منتج' : 'منتجات'}`}</p>
    </>
  )
}

export function CasesPage() {
  const s = useStore()
  const model = findModel(s, s.modelId)
  const [f, setF] = useState<FacetState>(emptyFacets)
  const [sort, setSort] = useState('featured')
  const [open, setOpen] = useState(false)
  const acc = { price: (c: (typeof s.colors)[number]) => c.price, stock: (c: (typeof s.colors)[number]) => c.stock, key: (c: (typeof s.colors)[number]) => c.id }
  const list = sortBy(filterBy(s.colors, f, acc), sort, acc)
  const inStock = s.colors.filter((c) => c.stock > 0).length
  const outStock = s.colors.length - inStock

  return (
    <main className="collection">
      <section className="cg-hero">
        <img className="cg-hero-img" src={casesHero} alt="" />
        <span className="cg-mark">غلاف</span>
        <h1 className="cg-title">كفرات</h1>
      </section>

      <p className="cg-desc">
        كفر مخملي بقصّة مظبوطة على موبايلك، فتحات كاميرا نضيفة، وحدود مخيطة بتعيش معك.
        بتقدر تبدّل شكله في أي وقت بباتش واحد — نفس الكفر، شكل جديد كل يوم.
        بيجي بستة ألوان، وبنركّبه لك على أي موديل، وبتختار الباتش اللي بيعجبك من قسم الباتشات.
        الدفع عند الاستلام، والتوصيل لكل مناطق غزة.
      </p>

      <section className="cg-wrap">
        <button className={`cg-bar${activeCount(f) ? ' on' : ''}`} onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M3 6h18M6 12h12M10 18h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span>تصفية وترتيب</span>
        </button>

        <p className="cg-count">{list.length === 0 ? 'ما في نتائج' : `${list.length} ${list.length === 1 ? 'منتج' : 'منتجات'}`}</p>

        <ul className="cg-grid">
          {list.map((c) => (
            <li key={c.id} className="cg-card">
              <div className="cg-media">
                <a href={`#/p/${c.id}`} className="cg-media-link" aria-label={`كفر ${c.name}`}>
                  <CasePhoto color={c} layout={model?.layout || 'applePro'} patches={s.patches} />
                </a>
                <a className="cg-sim" href={`#/p/${c.id}`} aria-label={`منتجات مشابهة لكفر ${c.name}`}>
                  <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="9" cy="10" r="1.6" fill="currentColor" /><path d="m5 18 5-5 3.5 3.5L17 13l2 2.4V18z" fill="currentColor" /></svg>
                </a>
                <a className="cg-qv" href={`#/p/${c.id}`} aria-label={`أضف كفر ${c.name} للسلة`}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 6h2l2 10h9l2-7H7.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="9.5" cy="19" r="1.4" fill="currentColor" /><circle cx="16" cy="19" r="1.4" fill="currentColor" /></svg>
                </a>
              </div>
              <div className="cg-info">
                <div className="cg-top">
                  <span className="cg-vendor">غلاف</span>
                  <span className="cg-swatches">
                    {s.colors.map((c2) => (
                      <a key={c2.id} href={`#/p/${c2.id}`} className={`cg-swatch${c2.id === c.id ? ' on' : ''}`} style={{ background: c2.hex }} aria-label={c2.name} />
                    ))}
                  </span>
                </div>
                <a className="cg-name" href={`#/p/${c.id}`}>كفر {c.name}</a>
                <div className="cg-price">{money(c.price)} <s>{money(Math.round(c.price*1.45))}</s></div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <FacetsAside f={f} open={open} setOpen={setOpen}
        groups={[
          {
            title: 'التوفر', active: f.inStock || f.outStock,
            onReset: () => setF((p) => ({ ...p, inStock: false, outStock: false })),
            body: (
              <>
                <Check label="متوفر" count={inStock} on={f.inStock} onToggle={() => setF((p) => ({ ...p, inStock: !p.inStock }))} />
                <Check label="خلص" count={outStock} on={f.outStock} onToggle={() => setF((p) => ({ ...p, outStock: !p.outStock }))} />
              </>
            ),
          },
          {
            title: 'السعر', active: f.from !== '' || f.to !== '',
            onReset: () => setF((p) => ({ ...p, from: '', to: '' })),
            body: <PriceRange cur={store.currency} from={f.from} to={f.to} setFrom={(v) => setF((p) => ({ ...p, from: v }))} setTo={(v) => setF((p) => ({ ...p, to: v }))} />,
          },
          {
            title: 'اللون', active: f.picks.length > 0,
            onReset: () => setF((p) => ({ ...p, picks: [] })),
            body: (
              <>
                {s.colors.map((c) => (
                  <Check
                    key={c.id} label={c.name} on={f.picks.includes(c.id)}
                    onToggle={() => setF((p) => ({ ...p, picks: p.picks.includes(c.id) ? p.picks.filter((x) => x !== c.id) : [...p.picks, c.id] }))}
                  />
                ))}
              </>
            ),
          },
        ]}
      />
    </main>
  )
}

export function PatchesPage() {
  const s = useStore()
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [f, setF] = useState<FacetState>(emptyFacets)
  const [sort, setSort] = useState('featured')
  const [open, setOpen] = useState(false)
  const acc = { price: (p: (typeof s.patches)[number]) => p.price, stock: (p: (typeof s.patches)[number]) => p.stock, key: (p: (typeof s.patches)[number]) => p.category }
  const base = useMemo(() => {
    const nq = norm(q)
    return s.patches.filter((p) => (!cat || cat === 'all' || p.category === cat) && (!nq || norm(p.name).includes(nq)))
  }, [s.patches, cat, q])
  const list = sortBy(filterBy(base, f, acc), sort, acc)
  const inStock = s.patches.filter((p) => p.stock > 0).length

  return (
    <main className="collection">
      <div className="patches-head">
        <h1 className="patches-title">تسوّق الباتشات</h1>
        <p className="patches-sub">قماش مخملي بحدود مخيطة، بيلزق أو بيتركّب مع الكفر. اختار تصنيف.</p>
      </div>
      <div className="cat-grid">
        {[...patchCategories, { id: 'all', name: 'كل الباتشات' }].map((c) => (
          <button
            key={c.id}
            className={`cat-tile ${cat === c.id ? 'on' : ''}`}
            onClick={() => setCat(cat === c.id ? '' : c.id)}
          >
            <span className="cat-art">
              {SKETCH[c.id] ? <img src={SKETCH[c.id]} alt="" loading="lazy" /> : null}
            </span>
            <span className="cat-label">{c.name}</span>
          </button>
        ))}
      </div>
      <div className="patches-search">
        <div className="field">
          <svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true" className="field-icon">
            <circle cx="7.8" cy="7.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="m11.8 11.8 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر على باتش" aria-label="ابحث في الباتشات" />
        </div>
        {cat && <button className="chip on" onClick={() => setCat('')}>← كل التصنيفات</button>}
      </div>
      <div className="coll-layout">
        <FacetsAside f={f} open={open} setOpen={setOpen}
          groups={[
            {
              title: 'التصنيف', active: f.picks.length > 0,
              onReset: () => setF((p) => ({ ...p, picks: [] })),
              body: (
                <>
                  {patchCategories.map((c) => (
                    <Check
                      key={c.id} label={c.name} count={s.patches.filter((p) => p.category === c.id).length}
                      on={f.picks.includes(c.id)}
                      onToggle={() => setF((p) => ({ ...p, picks: p.picks.includes(c.id) ? p.picks.filter((x) => x !== c.id) : [...p.picks, c.id] }))}
                    />
                  ))}
                </>
              ),
            },
            {
              title: 'السعر', active: f.from !== '' || f.to !== '',
              onReset: () => setF((p) => ({ ...p, from: '', to: '' })),
              body: <PriceRange cur={store.currency} from={f.from} to={f.to} setFrom={(v) => setF((p) => ({ ...p, from: v }))} setTo={(v) => setF((p) => ({ ...p, to: v }))} />,
            },
            {
              title: 'التوفر', active: f.inStock || f.outStock,
              onReset: () => setF((p) => ({ ...p, inStock: false, outStock: false })),
              body: (
                <>
                  <Check label="متوفر" count={inStock} on={f.inStock} onToggle={() => setF((p) => ({ ...p, inStock: !p.inStock }))} />
                  <Check label="خلص" count={s.patches.length - inStock} on={f.outStock} onToggle={() => setF((p) => ({ ...p, outStock: !p.outStock }))} />
                </>
              ),
            },
          ]}
        />
        <div className="coll-main">
          <CollBar sort={sort} setSort={setSort} open={open} setOpen={setOpen} count={list.length} activeTotal={activeCount(f)} />
          <div className="patch-grid page-grid coll-grid">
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
          {list.length === 0 && <p className="coll-empty">ما في باتشات بهالفلاتر. جرّب مسحها.</p>}
        </div>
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
  const [magsafe, setMagsafe] = useState(true)
  const model = findModel(s, s.modelId)

  if (color) {
    const quickModels = s.models.filter((m) => m.brand === 'apple').slice(0, 4)
    return (
      <main className="product-page">
        <nav className="crumbs" aria-label="مسار التنقل">
          <a href="#/">الرئيسية</a><span>/</span><a href="#/collections/f">الكفرات</a><span>/</span><b>كفر {color.name}</b>
        </nav>
        <div className="product">
          <div className="product-media">
            <div className="product-visual" style={{ background: color.panel }}>
              <CasePhoto color={color} layout={model?.layout || 'applePro'} patches={s.patches} />
            </div>
            <div className="product-thumbs">
              {s.colors.map((c) => (
                <a key={c.id} href={`#/p/${c.id}`} className={`thumb ${c.id === color.id ? 'on' : ''}`} style={{ background: c.panel }}>
                  <CasePhoto color={c} patches={s.patches} showLogo={false} />
                </a>
              ))}
            </div>
          </div>
          <div className="product-copy">
            <h1>كفر {color.name}</h1>
            <p className="stars" aria-label="تقييم ٥ من ٥">★★★★★</p>
            <p className="price big">{money(color.price)}</p>
            <p className="tax-note">شامل الضريبة. التوصيل بينحسب عند الدفع.</p>

            <div className="opt-block">
              <p className="opt-label">الموديل</p>
              <div className="opt-row">
                {quickModels.map((m) => (
                  <button
                    key={m.id}
                    className={`opt-chip ${model?.id === m.id ? 'on' : ''}`}
                    onClick={() => selectModel(m.id)}
                  >{m.name}</button>
                ))}
                <button className="opt-chip" onClick={() => setPicker(true)}>كل الموديلات</button>
              </div>
            </div>

            <div className="opt-block">
              <p className="opt-label">اللون: {color.name}</p>
              <div className="opt-swatches">
                {s.colors.map((c) => (
                  <a key={c.id} href={`#/p/${c.id}`} className={`opt-swatch ${c.id === color.id ? 'on' : ''}`} style={{ background: c.hex }} aria-label={c.name} />
                ))}
              </div>
            </div>

            <div className="opt-block">
              <p className="opt-label">النوع</p>
              <div className="opt-row">
                <button className={`opt-chip ${magsafe ? 'on' : ''}`} onClick={() => setMagsafe(true)}>MagSafe</button>
                <button className={`opt-chip ${!magsafe ? 'on' : ''}`} onClick={() => setMagsafe(false)}>بدون MagSafe</button>
              </div>
            </div>

            <button
              className="btn primary buy-btn"
              onClick={() => {
                if (!model) { setPicker(true); return }
                addLine({
                  kind: 'case', refId: color.id,
                  name: `كفر ${color.name}${model ? ` — ${model.name}` : ''}${magsafe ? ' · MagSafe' : ''}`,
                  price: color.price + (magsafe ? MAGSAFE_EXTRA : 0), qty: 1,
                  modelId: model?.id, modelName: model?.name, colorHex: color.hex, patchIds: [],
                })
                setAdded(true); setTimeout(() => setAdded(false), 1800)
              }}
            >{added ? 'انضاف للسلة ✓' : model ? 'أضف للسلة' : 'اختار الموديل أول'}</button>
            <button className="btn ghost buy-btn" onClick={() => navigate('/')}>ركّب باتشات على الكفر</button>

            <div className="product-desc">
              <p>
                كفر غلاف المخملي بيجمع الشكل والحماية: خامة سيليكون مطفي مريحة بالإيد، هيكل بولي كربونات جوّاه
                بيمتص الصدمات، وحواف مرتفعة ١.٢ مم بتحمي الكاميرا والشاشة.
              </p>
              <ul>
                <li>فتحات كاميرا وأزرار مضبوطة على كل موديل، مش مقاس عام.</li>
                <li>ملمس مطفي ما بيلمّع ولا بيترك بصمات.</li>
                <li>بيشتغل مع الشاحن اللاسلكي، ونسخة MagSafe بتمسك أقوى.</li>
                <li>بتقدر تركّب عليه باتشات مطرزة وتغيّرها وقت ما بدك.</li>
              </ul>
            </div>

            <dl className="specs">
              <div><dt>الخامة</dt><dd>سيليكون مخملي + بولي كربونات</dd></div>
              <div><dt>الحماية</dt><dd>حواف مرتفعة ١.٢ مم</dd></div>
              <div><dt>التوصيل</dt><dd>١–٢ يوم لكل مناطق غزة</dd></div>
              <div><dt>الدفع</dt><dd>عند الاستلام</dd></div>
            </dl>
          </div>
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
