import { useMemo, useState } from 'react'
import { addLine, getState, merchantCity, merchantCountry, merchantLocation, useStore, type Merchant } from '../lib/store'
import { PatchSVG } from '../components/PatchArt'
import { money } from '../lib/format'
import { useChunked } from '../lib/useChunked'

// قسم المتاجر: الزبون بيشوف التجار ومواقعهم (دولة/مدينة/منطقة) قبل ما يشتري،
// و«عرض الستيكرات» بيحمّل ستيكرات هالمتجر بس — خفيف، على دفعات.
type StoreCard = {
  key: string
  slug: string
  name: string
  country: string
  city: string
  location: string
  stickers: number
  cases: number
  merchant?: Merchant
}

function cards(): StoreCard[] {
  const raw = getState()
  const ghilaf: StoreCard = {
    key: 'ghilaf', slug: 'ghilaf', name: 'غلاف',
    country: 'فلسطين', city: 'غزة', location: 'فلسطين · غزة',
    stickers: raw.patches.filter((p) => !p.merchantId).length,
    cases: raw.colors.filter((c) => !c.merchantId).length,
  }
  const rest = raw.merchants.map((m) => ({
    key: m.id, slug: m.slug, name: m.storeName,
    country: merchantCountry(m), city: merchantCity(m), location: merchantLocation(m),
    stickers: raw.patches.filter((p) => p.merchantId === m.id).length,
    cases: raw.colors.filter((c) => c.merchantId === m.id).length,
    merchant: m,
  }))
  return [ghilaf, ...rest]
}

export function StoresPage() {
  useStore() // إعادة رسم عند تغيّر التجار/المنتجات
  const [country, setCountry] = useState('')
  const [city, setCity] = useState('')
  const all = cards()
  const countries = [...new Set(all.map((c) => c.country))]
  const cities = [...new Set(all.filter((c) => !country || c.country === country).map((c) => c.city))]
  const list = all.filter((c) => (!country || c.country === country) && (!city || c.city === city))

  return (
    <main className="collection stores-page">
      <div className="patches-head">
        <h1 className="patches-title">المتاجر</h1>
        <p className="stores-sub">اختار متجر وشوف ستيكراته لحالها — وموقعه واضح قبل ما تشتري.</p>
      </div>
      <div className="store-chips" aria-label="فلتر الدولة">
        <button className={`chip ${country === '' ? 'on' : ''}`} onClick={() => { setCountry(''); setCity('') }}>كل الدول</button>
        {countries.map((c) => (
          <button key={c} className={`chip ${country === c ? 'on' : ''}`} onClick={() => { setCountry(country === c ? '' : c); setCity('') }}>{c}</button>
        ))}
      </div>
      <div className="store-chips" aria-label="فلتر المدينة">
        <button className={`chip ${city === '' ? 'on' : ''}`} onClick={() => setCity('')}>كل المدن</button>
        {cities.map((c) => (
          <button key={c} className={`chip ${city === c ? 'on' : ''}`} onClick={() => setCity(city === c ? '' : c)}>{c}</button>
        ))}
      </div>
      <div className="stores-grid">
        {list.map((c) => (
          <article key={c.key} className="store-card">
            <h2>{c.name}</h2>
            <p className="store-loc">📍 {c.location}</p>
            <p className="store-counts">عارض {c.stickers} ستيكر · {c.cases} كفر</p>
            <a className="btn" href={`#/stores/${c.slug}`}>عرض الستيكرات</a>
          </article>
        ))}
      </div>
      {list.length === 0 && <p className="coll-empty">ما في متاجر بهالموقع بعد.</p>}
      <p className="stores-sub"><a href="#/collections/shop-patches">أو شوف ستيكرات كل المتاجر مع بعض ←</a></p>
    </main>
  )
}

// لوحة ستيكرات متجر واحد: بتتحمّل ستيكراته بس، على دفعات، والشراء منه مباشرة.
export function StoreBoardPage({ slug }: { slug: string }) {
  useStore()
  const raw = getState()
  const merchant = slug === 'ghilaf' ? undefined : raw.merchants.find((m) => m.slug === slug)
  const [q, setQ] = useState('')
  const list = useMemo(
    () => raw.patches.filter((p) => (merchant ? p.merchantId === merchant.id : !p.merchantId)
      && (!q || p.name.includes(q))),
    [raw.patches, merchant, q],
  )
  const { count, sentinel, hasMore } = useChunked(list.length, 48, `${slug}|${q}`)
  if (slug !== 'ghilaf' && !merchant) {
    return (
      <main className="collection stores-page">
        <p className="coll-empty">هالمتجر مش موجود. <a href="#/stores">رجوع للمتاجر</a></p>
      </main>
    )
  }
  const name = merchant ? merchant.storeName : 'غلاف'
  return (
    <main className="collection stores-page">
      <div className="patches-head">
        <h1 className="patches-title">{name}</h1>
        <p className="stores-sub">📍 {merchantLocation(merchant)} · {list.length} ستيكر — طلبك بيروح لهالمتجر.</p>
      </div>
      <div className="patches-search">
        <div className="field">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`دوّر بستيكرات ${name}`} aria-label="ابحث بستيكرات المتجر" />
        </div>
        <a className="chip" href="#/stores">← كل المتاجر</a>
      </div>
      <div className="patch-grid page-grid coll-grid">
        {list.slice(0, count).map((p) => (
          <article key={p.id} className="patch-card">
            <a href={`#/p/${p.id}`} className="patch-card-art" aria-label={p.name}>
              <PatchSVG art={p.art} />
            </a>
            <div className="patch-card-body">
              <h3>{p.name}</h3>
              <span className="cg-vendor">{name} · {merchantLocation(merchant)}</span>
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
      {list.length === 0 && <p className="coll-empty">هالمتجر ما عارض ستيكرات بعد.</p>}
    </main>
  )
}
