import { useEffect, useMemo, useState } from 'react'
import { useRoute } from '../lib/router'
import { patchCategories, store } from '../data/catalog'
import { money, norm } from '../lib/format'
import { addLine, findModel, merchantLocation, selectModel, storeNameOf, useStore } from '../lib/store'
import { CasePhoto } from '../components/CasePhoto'
import { PatchSVG } from '../components/PatchArt'
import { coverOf } from '../data/stickers'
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
import { t, translateName, useLang } from '../lib/i18n'
import { DICT } from '../lib/dict'
export const CASES_DESC = 'كفر مخملي بقصّة مظبوطة على موبايلك، فتحات كاميرا نضيفة، وحدود مخيطة بتعيش معك. بتقدر تبدّل شكله في أي وقت بباتش واحد — نفس الكفر، شكل جديد كل يوم. بيجي بستة ألوان، وبتختار موديلك والباتش اللي بيعجبك من قسم الباتشات. بنأكد التوصيل معك على واتساب.'
import { navigate } from '../lib/router'
import { useChunked } from '../lib/useChunked'
import type { ReactNode } from 'react'
import { FacetSection, Check, PriceRange, SortSelect, filterBy, sortBy, activeCount, emptyFacets } from '../components/Facets'
import type { FacetState } from '../components/Facets'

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
  f, open, setOpen, groups, count, onClear, sort, setSort,
}: {
  f: FacetState
  open: boolean
  setOpen: (v: boolean) => void
  groups: { title: string; active: boolean; onReset: () => void; body: ReactNode }[]
  count?: number
  onClear?: () => void
  sort?: string
  setSort?: (v: string) => void
}) {
  return (
    <>
      <aside className={`facets ${open ? 'open' : ''}`}>
        <header className="facets-head">
          <div>
            <h2>تصفية وترتيب</h2>
            {count !== undefined && <p className="facets-count">{count} {count === 1 ? 'منتج' : 'منتجات'}</p>}
          </div>
          <button className="facets-x" aria-label="سكّر" onClick={() => setOpen(false)}>
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" /></svg>
          </button>
        </header>
        <div className="facets-body">
          {groups.map((g) => (
            <FacetSection key={g.title} title={g.title} active={g.active} onReset={g.onReset}>
              {g.body}
            </FacetSection>
          ))}
        </div>
        {sort !== undefined && setSort && (
          <div className="facets-sort">
            <span>ترتيب</span>
            <SortSelect value={sort} onChange={setSort} />
          </div>
        )}
        <footer className="facets-foot">
          <button className="facets-apply" onClick={() => setOpen(false)}>تطبيق</button>
          <button className="facets-clear" onClick={() => { onClear?.(); groups.forEach((g) => g.onReset()) }}>مسح</button>
        </footer>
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
  const [lang] = useLang()
  return (
    <>
      <div className="coll-bar">
        <SortSelect value={sort} onChange={setSort} />
        <div className="coll-bar-right">
          <button className={`btn ghost filter-toggle ${activeTotal ? 'on' : ''}`} onClick={() => setOpen(!open)}>
            {t('تصفية', lang)}{activeTotal ? ` (${activeTotal})` : ''}
          </button>
          <div className="density" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="17" height="17"><g fill="currentColor"><rect x="1" y="2" width="7" height="7" rx="1" /><rect x="12" y="2" width="7" height="7" rx="1" /><rect x="1" y="11" width="7" height="7" rx="1" /><rect x="12" y="11" width="7" height="7" rx="1" /></g></svg>
            <svg viewBox="0 0 20 20" width="17" height="17"><g fill="currentColor"><rect x="1" y="2" width="4.5" height="7" rx="1" /><rect x="7.7" y="2" width="4.5" height="7" rx="1" /><rect x="14.5" y="2" width="4.5" height="7" rx="1" /><rect x="1" y="11" width="4.5" height="7" rx="1" /><rect x="7.7" y="11" width="4.5" height="7" rx="1" /><rect x="14.5" y="11" width="4.5" height="7" rx="1" /></g></svg>
            <svg viewBox="0 0 20 20" width="17" height="17"><g fill="currentColor"><rect x="1" y="2" width="3" height="7" rx=".8" /><rect x="6" y="2" width="3" height="7" rx=".8" /><rect x="11" y="2" width="3" height="7" rx=".8" /><rect x="16" y="2" width="3" height="7" rx=".8" /><rect x="1" y="11" width="3" height="7" rx=".8" /><rect x="6" y="11" width="3" height="7" rx=".8" /><rect x="11" y="11" width="3" height="7" rx=".8" /><rect x="16" y="11" width="3" height="7" rx=".8" /></g></svg>
          </div>
        </div>
      </div>
      <p className="coll-count">{count === 0 ? t('ما في نتائج', lang) : `${count} ${t(count === 1 ? 'منتج' : 'منتجات', lang).toLowerCase()}`}</p>
    </>
  )
}

export function CasesPage() {
  const [lang] = useLang()
  const s = useStore()
  const model = findModel(s, s.modelId)
  const [f, setF] = useState<FacetState>(emptyFacets)
  const [sort, setSort] = useState('featured')
  const [open, setOpen] = useState(false)
  const [storeF, setStoreF] = useState('')
  const acc = { price: (c: (typeof s.colors)[number]) => c.price, stock: (c: (typeof s.colors)[number]) => c.stock, key: (c: (typeof s.colors)[number]) => c.id }
  const list = sortBy(filterBy(s.colors.filter((c) => !storeF || (c.merchantId || 'ghilaf') === storeF), f, acc), sort, acc)
  const inStock = s.colors.filter((c) => c.stock > 0).length
  const outStock = s.colors.length - inStock

  return (
    <main className="collection">
      <section className="cg-hero">
        <img className="cg-hero-img" src={casesHero} alt="" />
        <h1 className="cg-title">كفرات</h1>
      </section>

      <p className="cg-desc">{t(CASES_DESC, lang)}</p>

      <section className="cg-wrap">
        <button className={`cg-bar${activeCount(f) ? ' on' : ''}`} onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M3 6h18M6 12h12M10 18h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span>تصفية وترتيب</span>
        </button>

        {s.merchants.length > 0 && (
          <div className="store-chips" aria-label="فلتر المتجر">
            <button className={`chip ${storeF === '' ? 'on' : ''}`} onClick={() => setStoreF('')}>كل المتاجر</button>
            <button className={`chip ${storeF === 'ghilaf' ? 'on' : ''}`} onClick={() => setStoreF('ghilaf')}>غلاف</button>
            {s.merchants.map((m) => <button key={m.id} className={`chip ${storeF === m.id ? 'on' : ''}`} onClick={() => setStoreF(m.id)}>{m.storeName}</button>)}
          </div>
        )}
        <p className="cg-count">{list.length === 0 ? t('ما في نتائج', lang) : `${list.length} ${t(list.length === 1 ? 'منتج' : 'منتجات', lang).toLowerCase()}`}</p>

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
                  <span className="cg-vendor">{storeNameOf(s, c.merchantId)}</span>
                  <span className="cg-swatches">
                    {s.colors.map((c2) => (
                      <a key={c2.id} href={`#/p/${c2.id}`} className={`cg-swatch${c2.id === c.id ? ' on' : ''}`} style={{ background: c2.hex }} aria-label={c2.name} />
                    ))}
                  </span>
                </div>
                <a className="cg-name" href={`#/p/${c.id}`}>{translateName(`كفر ${c.name}`, lang)}</a>
                <div className="cg-price">{money(c.price)}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <FacetsAside f={f} open={open} setOpen={setOpen} count={list.length} onClear={() => setF(emptyFacets)} sort={sort} setSort={setSort}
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
  const [storeSel, setStoreSel] = useState<string[]>(['ghilaf']) // الافتراضي أولًا وخفيف؛ اختيار متعدد للمتاجر
  const toggleStore = (id: string) => setStoreSel((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))
  const base = useMemo(() => {
    const nq = norm(q)
    return s.patches.filter((p) => (!cat || cat === 'all' || p.category === cat) && (!storeSel.length || storeSel.includes(p.merchantId || 'ghilaf')) && (!nq || norm(p.name).includes(nq) || norm(storeNameOf(s, p.merchantId)).includes(nq)))
  }, [s.patches, s.merchants, cat, q, storeSel])
  const list = sortBy(filterBy(base, f, acc), sort, acc)
  const inStock = s.patches.filter((p) => p.stock > 0).length
  const { count, sentinel, hasMore } = useChunked(list.length, 48, `${cat}|${q}|${storeSel.join(',')}|${sort}|${JSON.stringify(f)}`)

  return (
    <main className="collection">
      <div className="patches-head">
        <h1 className="patches-title">تسوّق الباتشات</h1>
      </div>
      <div className="cat-grid">
        {patchCategories.map((c) => (
          <button
            key={c.id}
            className={`cat-tile ${cat === c.id ? 'on' : ''}`}
            onClick={() => setCat(cat === c.id ? '' : c.id)}
          >
            <span className="cat-art">
              {coverOf(c.id) ? <img src={coverOf(c.id)} alt="" loading="lazy" decoding="async" /> : null}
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
      {s.merchants.length > 0 && (
          <div className="store-chips" aria-label="فلتر المتجر">
            <button className={`chip ${storeSel.length === 0 ? 'on' : ''}`} onClick={() => setStoreSel([])}>كل المتاجر</button>
            <button className={`chip ${storeSel.includes('ghilaf') ? 'on' : ''}`} onClick={() => toggleStore('ghilaf')}>غلاف</button>
            {s.merchants.map((m) => <button key={m.id} className={`chip ${storeSel.includes(m.id) ? 'on' : ''}`} onClick={() => toggleStore(m.id)}>{m.storeName}</button>)}
            <a className="chip" href="#/stores">قسم المتاجر ←</a>
          </div>
        )}
      <div className="coll-layout">
        <FacetsAside f={f} open={open} setOpen={setOpen} count={list.length} onClear={() => setF(emptyFacets)} sort={sort} setSort={setSort}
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
            {list.slice(0, count).map((p) => (
              <article key={p.id} className="patch-card">
                <a href={`#/p/${p.id}`} className="patch-card-art" aria-label={p.name}>
                  <PatchSVG art={p.art} />
                </a>
                <div className="patch-card-body">
                  <h3>{p.name}</h3>
                <span className="cg-vendor">{storeNameOf(s, p.merchantId)} · {merchantLocation(s.merchants.find((m) => m.id === p.merchantId))}</span>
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
            {hasMore && <span ref={sentinel} aria-hidden="true" style={{ display: 'block', height: 1 }} />}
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
  const [magsafe, setMagsafe] = useState(false)
  const [lang] = useLang()
  const model = findModel(s, s.modelId)

  if (color) {
    const apple = s.models.filter((m) => m.brand === 'apple')
    const quick = apple.slice(0, 4)
    const total = color.price
    const cta = () => {
      if (!model) { setPicker(true); return }
      addLine({
        kind: 'case', refId: color.id,
        name: `كفر ${color.name}${model ? ` — ${model.name}` : ''}${magsafe ? ' · MagSafe' : ''}`,
        price: total, qty: 1,
        modelId: model?.id, modelName: model?.name, colorHex: color.hex, patchIds: [],
      })
      setAdded(true); setTimeout(() => setAdded(false), 1800)
    }
    return (
      <main className="pp">
        <div className="pp-media">
          <div className="pp-shot">
            <CasePhoto color={color} layout={model?.layout || 'applePro'} patches={s.patches} />
          </div>
          <button className="pp-zoom" aria-label="تكبير">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
          </button>
          <div className="pp-arrows">
            <button aria-label="السابق">←</button><span>|</span><button aria-label="التالي">→</button>
          </div>
        </div>

        <div className="pp-body">
          <nav className="pp-crumbs">
            <a href="#/">الرئيسية</a><span>/</span><a href="#/collections/f">الكفرات</a><span>/</span>
          </nav>

          <h1 className="pp-title">{translateName(`كفر ${color.name}`, lang)}</h1>
          <div className="p-stars" aria-label="5/5">★★★★★</div>
          <div className="pp-price">{money(total)}</div>
          <p className="pp-tax">شامل الضريبة. <a href="#/shipping">التوصيل</a> بينحسب عند الدفع.</p>

          <fieldset className="pp-field pp-field-model">
            <legend>الموديل</legend>
            <div className="pp-chips">
              {quick.map((m) => (
                <button key={m.id} className={`pp-chip ${model?.id === m.id ? 'on' : ''}`} onClick={() => selectModel(m.id)}>{m.name}</button>
              ))}
              <button className="pp-chip" onClick={() => setPicker(true)}>كل الموديلات</button>
            </div>
          </fieldset>

          <fieldset className="pp-field">
            <legend>{t('اللون', lang)}: {t(color.name, lang)}</legend>
            <div className="pp-swatches">
              {s.colors.map((c) => (
                <a key={c.id} href={`#/p/${c.id}`} className={`pp-swatch ${c.id === color.id ? 'on' : ''}`} style={{ background: c.hex }} aria-label={c.name} />
              ))}
            </div>
          </fieldset>

          <fieldset className="pp-field">
            <legend>النوع</legend>
            <div className="pp-chips">
              <button className={`pp-chip ${magsafe ? 'on' : ''}`} onClick={() => setMagsafe(true)}>MagSafe</button>
              <button className={`pp-chip ${!magsafe ? 'on' : ''}`} onClick={() => setMagsafe(false)}>بدون MagSafe</button>
            </div>
          </fieldset>

          <button className={`pp-submit ${model ? 'ready' : ''}`} onClick={cta}>
            {added ? 'انضاف للسلة ✓' : model ? 'أضف للسلة' : 'اختار الموديل أول'}
          </button>

          <div className="pp-desc">
            <p>{t('كفر غلاف المخملي بيجمع الشكل والحماية: خامة قماش مخملي مبطّنة، هيكل بولي كربونات جوّاه بيمتص الصدمات، وحواف مرتفعة ١.٢ مم بتحمي الكاميرا والشاشة.', lang)}</p>
            <ul>
              <li>{t('فتحات كاميرا وأزرار مضبوطة على كل موديل، مش مقاس عام.', lang)}</li>
              <li>{t('قماش مخملي ما بيلمّع ولا بيترك بصمات.', lang)}</li>
              <li>{t('بتقدر تركّب عليه باتشات وتغيّرها وقت ما بدك.', lang)}</li>
            </ul>
          </div>

          <section className="pp-how">
            <h2>{t('كيف بيشتغل', lang)}</h2>
            <ol>
              <li>{t('اضغط الباتش على ظهر الكفر المخملي وبيثبت مكانه.', lang)}</li>
              <li>{t('اقشعه وغيّره بباتش ثاني وقت ما بدك.', lang)}</li>
              <li>{t('اخلط الباتشات على ذوقك: زيتون، قهوة، بطيخ، تراث وعلم.', lang)}</li>
              <li>{t('الباتشات بتنشترى لحالها، والكفر بيضل نفسه.', lang)}</li>
            </ol>
          </section>

          <div className="pp-acc">
            <details><summary>كيف بيشتغل؟</summary><p>اختار الموديل واللون، وبعدها بتقدر تضيف باتشات على الكفر من صفحة التركيب.</p></details>
            <details><summary>التوصيل والدفع</summary><p>بنوصّل لكل مناطق غزة، وبنتفق على التفاصيل معك على واتساب.</p></details>
          </div>
        </div>


          <section className="similar">
            <h2>{t('منتجات مشابهة', lang)}</h2>
            <div className="patch-grid page-grid coll-grid">
              {s.colors.filter((c) => c.id !== color.id).slice(0, 4).map((c) => (
                <article key={c.id} className="patch-card">
                  <a href={`#/p/${c.id}`} className="patch-card-art" aria-label={`كفر ${c.name}`}>
                    <CasePhoto color={c} layout={model?.layout || 'applePro'} patches={s.patches} />
                  </a>
                  <div className="patch-card-body">
                    <h3>{translateName(`كفر ${c.name}`, lang)}</h3>
                    <div className="patch-card-buy"><span className="price">{money(c.price)}</span></div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        <div className="pp-bar">
          <span className="pp-bar-price">{money(total)}</span>
          <button className={`pp-bar-cta ${model ? 'ready' : ''}`} onClick={cta}>
            {added ? 'انضاف ✓' : model ? 'أضف للسلة' : 'اختار الموديل أول'}
          </button>
          <button className="pp-bar-buy" onClick={() => { if (!model) { setPicker(true); return } cta(); navigate('/cart') }}>{t('اشتري هلق', lang)}</button>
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
          <nav className="pp-crumbs">
            <a href="#/">الرئيسية</a><span>/</span><a href="#/collections/shop-patches">الباتشات</a><span>/</span><span className="pp-crumb-cur">{patch.name}</span>
          </nav>
          <h1 className="pp-title pp-title-up">{patch.name}</h1>
          <div className="p-stars" aria-label="5/5">★★★★★</div>
          <div className="pp-price">{money(patch.price)}</div>
          <p className="pp-tax">شامل الضريبة. <a href="#/shipping">التوصيل</a> بينحسب عند الدفع.</p>
          <div className="pp-stack">
            <button
              className="pp-add"
              onClick={() => { addLine({ kind: 'patch', refId: patch.id, name: `باتش ${patch.name}`, price: patch.price, qty: 1 }); setAdded(true); setTimeout(() => setAdded(false), 1800) }}
            >{added ? 'انضاف ✓' : 'أضف للسلة'}</button>
            <button
              className="pp-buy"
              onClick={() => { addLine({ kind: 'patch', refId: patch.id, name: `باتش ${patch.name}`, price: patch.price, qty: 1 }); navigate('/cart') }}
            >اشتري هلق</button>
          </div>
          <p className="lede">{t('باتش مخملي بقصّة دايك-كت وحواف بيضاء', lang)} — {patch.name}.</p>
          <dl className="specs">
            <div><dt>{t('المقاس', lang)}</dt><dd>{patch.size === 's' ? t('صغير ٤ سم', lang) : patch.size === 'm' ? t('وسط ٦ سم', lang) : t('كبير ٨ سم', lang)}</dd></div>
            <div><dt>{t('التركيب', lang)}</dt><dd>{t('لاصق من ورا + خياطة اختيارية', lang)}</dd></div>
            <div><dt>{t('المخزون', lang)}</dt><dd>{patch.stock > 0 ? `${patch.stock} ${t('قطعة', lang)}` : t('بالطلب', lang)}</dd></div>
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

// صفحة نتائج البحث — نسخة الأصل: عنوان كبير بالوسط، حقل دائري، شريط فلتر أسود، شبكة منتجات
export function SearchResultsPage() {
  const [lang] = useLang()
  const s = useStore()
  const { query } = useRoute()
  const urlQ = query.get('q') || ''
  const [q, setQ] = useState(urlQ)
  useEffect(() => { setQ(urlQ) }, [urlQ])
  const model = findModel(s, s.modelId)
  const nq = norm(q)
  const hay = (...vals: (string | undefined)[]) => vals.filter(Boolean).map((v) => norm(String(v)) + ' ' + norm(DICT[String(v)] ?? '')).join(' ')
  const cases = nq ? s.colors.filter((c) => hay(c.name, 'case', 'كفر').includes(nq)) : []
  const patchHits = nq ? s.patches.filter((p) => hay(p.name, p.category, 'patch', 'باتش').includes(nq)) : []
  const patches = patchHits.slice(0, 12)
  const total = cases.length + patchHits.length
  return (
    <main className="srch">
      <h1 className="srch-title">{t('نتائج البحث', lang)}</h1>
      <form className="srch-form" onSubmit={(e) => e.preventDefault()}>
        <span className="srch-ico">
          <svg viewBox="0 0 18 18" width="17" height="17" aria-hidden="true"><circle cx="7.8" cy="7.8" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="m11.8 11.8 4.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('ابحث', lang)} aria-label={t('ابحث', lang)} />
        <span className="srch-mic" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" /></svg>
        </span>
      </form>
      <div className="coll-bar srch-bar">
        <span className="srch-bar-t">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
          {t('تصفية وترتيب', lang)}
        </span>
      </div>
      <p className="srch-count">
        {nq
          ? lang === 'en'
            ? `${total} ${total === 1 ? 'result' : 'results'} found for “${q}”`
            : `${total} ${t(total === 1 ? 'نتيجة' : 'نتائج', lang)} ${t('عن', lang)} “${q}”`
          : t('اكتب شي تدوّر عليه', lang)}
      </p>
      {total > 0 && (
        <ul className="cg-grid srch-grid">
          {cases.map((c) => (
            <li key={c.id} className="cg-card">
              <div className="cg-media">
                <a href={`#/p/${c.id}`} className="cg-media-link" aria-label={`كفر ${c.name}`}>
                  <CasePhoto color={c} layout={model?.layout || 'applePro'} patches={s.patches} />
                </a>
                <button className="cg-cart" aria-label="أضف للسلة" onClick={() => addLine({ kind: 'case', refId: c.id, name: `كفر ${c.name}`, price: c.price, qty: 1 })}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h2.5l2.6 12h11l2.4-8H6" /></svg>
                </button>
              </div>
              <div className="cg-info">
                <span className="cg-vendor">{t('غلاف', lang)}</span>
                <a className="cg-name" href={`#/p/${c.id}`}>كفر {c.name}</a>
                <div className="cg-price">{money(c.price)}</div>
              </div>
            </li>
          ))}
          {patches.map((pt) => (
            <li key={pt.id} className="cg-card">
              <div className="cg-media">
                <a href="#/collections/shop-patches" className="cg-media-link" aria-label={pt.name}>
                  <PatchSVG art={pt.art} />
                </a>
                <button className="cg-cart" aria-label="أضف للسلة" onClick={() => addLine({ kind: 'patch', refId: pt.id, name: `باتش ${pt.name}`, price: pt.price, qty: 1 })}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h2.5l2.6 12h11l2.4-8H6" /></svg>
                </button>
              </div>
              <div className="cg-info">
                <span className="cg-vendor">{t('غلاف', lang)}</span>
                <a className="cg-name" href="#/collections/shop-patches">{pt.name}</a>
                <div className="cg-price">{money(pt.price)}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
