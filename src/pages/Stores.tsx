import { useMemo, useState } from 'react'
import { addLine, getState, isFavStore, merchantCity, merchantCountry, merchantLocation, toggleFavStore, useStore, type Merchant } from '../lib/store'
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
  photo?: string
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
    photo: m.photo,
    merchant: m,
  }))
  return [ghilaf, ...rest]
}

export function StoresPage() {
  useStore() // إعادة رسم عند تغيّر التجار/المنتجات
  const [country, setCountry] = useState('')
  const [city, setCity] = useState('')
  const [q, setQ] = useState('')
  const [favOnly, setFavOnly] = useState(false)
  const all = cards()
  const countries = [...new Set(all.map((c) => c.country))]
  const cities = [...new Set(all.filter((c) => !country || c.country === country).map((c) => c.city))]
  const list = all.filter((c) => (!country || c.country === country) && (!city || c.city === city) && (!q || c.name.includes(q)) && (!favOnly || isFavStore(c.key)))

  return (
    <main className="collection stores-page">
      <div className="patches-head">
        <h1 className="patches-title">المتاجر</h1>
        <p className="stores-sub">اختار متجر وشوف ستيكراته لحالها — وموقعه واضح قبل ما تشتري.</p>
      </div>
      <div className="patches-search">
        <div className="field">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="دوّر باسم المتجر" aria-label="ابحث عن متجر" />
        </div>
        <button className={`chip ${favOnly ? 'on' : ''}`} onClick={() => setFavOnly(!favOnly)} aria-pressed={favOnly}>♥ المفضلة</button>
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
            <a className="store-cover" href={`#/stores/${c.slug}`} aria-label={`منتجات ${c.name}`}>
              {c.photo
                ? <img src={c.photo} alt="" loading="lazy" decoding="async" />
                : <span className="store-cover-initial" aria-hidden="true">{c.name.replace(/^متجر\s*/, '').charAt(0) || 'غ'}</span>}
            </a>
            <button
              className={`store-fav ${isFavStore(c.key) ? 'on' : ''}`}
              onClick={() => toggleFavStore(c.key)}
              aria-pressed={isFavStore(c.key)}
              aria-label={isFavStore(c.key) ? `شيل ${c.name} من المفضلة` : `ضيف ${c.name} للمفضلة`}
            >{isFavStore(c.key) ? '♥' : '♡'}</button>
            <h2><a href={`#/stores/${c.slug}`}>{c.name}</a></h2>
            <p className="store-loc">📍 {c.location}</p>
            <p className="store-counts">عارض {c.stickers} ستيكر · {c.cases} كفر</p>
            <a className="btn" href={`#/stores/${c.slug}`}>عرض المنتجات</a>
          </article>
        ))}
      </div>
      {list.length === 0 && <p className="coll-empty">{favOnly ? 'ما عندك متاجر مفضلة بعد — اضغط القلب على أي متجر.' : 'ما في متاجر بهالموقع بعد.'}</p>}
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
        <button
          className={`chip store-fav-chip ${isFavStore(merchant?.id || 'ghilaf') ? 'on' : ''}`}
          onClick={() => toggleFavStore(merchant?.id || 'ghilaf')}
          aria-pressed={isFavStore(merchant?.id || 'ghilaf')}
        >{isFavStore(merchant?.id || 'ghilaf') ? '♥ بالمفضلة' : '♡ ضيفه للمفضلة'}</button>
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
