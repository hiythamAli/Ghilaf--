import { useStore, addLine, findModel } from '../lib/store'
import { money } from '../lib/format'
import { Builder } from '../components/Builder'
import { CaseArt } from '../components/CaseArt'
import { PatchSVG } from '../components/PatchArt'

export function Home() {
  const s = useStore()
  const model = findModel(s, s.modelId)
  const featured = s.patches.slice(0, 10)
  const topCases = s.colors.slice(0, 4)

  return (
    <>
      <Builder />

      <section className="home-tiles">
        <a className="tile tile-cases" href="#/cases">
          <div className="tile-copy">
            <p className="eyebrow">كفرات</p>
            <h2>ستايل يثبت</h2>
            <p className="tile-sub">ستة ألوان، مقاس جهازك بالضبط.</p>
            <span className="tile-cta">تسوّق الكفرات ‹</span>
          </div>
          <div className="tile-art">
            <CaseArt color={s.colors[0]} layout={model?.layout || 'applePro'} placed={[]} patches={s.patches} showLogo={false} />
            <CaseArt color={s.colors[1]} layout={model?.layout || 'applePro'} placed={[]} patches={s.patches} showLogo={false} />
            <CaseArt color={s.colors[2]} layout={model?.layout || 'applePro'} placed={[]} patches={s.patches} showLogo={false} />
          </div>
        </a>
        <a className="tile tile-patches" href="#/patches">
          <div className="tile-copy">
            <p className="eyebrow">باتشات</p>
            <h2>احكِ قصتك</h2>
            <p className="tile-sub">باتشات مخيطة على كل مزاج.</p>
            <span className="tile-cta">تسوّق الباتشات ‹</span>
          </div>
          <div className="tile-patches-art">
            {s.patches.slice(0, 7).map((p, i) => (
              <span key={p.id} className={`mini-patch mp-${i}`}><PatchSVG art={p.art} /></span>
            ))}
          </div>
        </a>
      </section>

      <section className="story">
        <header className="story-head">
          <p className="eyebrow">علّق قصتك</p>
          <h2>باتش على كل مزاج</h2>
          <a className="link-btn" href="#/patches">كل الباتشات ‹</a>
        </header>
        <div className="story-strip">
          {featured.map((p) => (
            <a key={p.id} className="story-item" href={`#/p/${p.id}`}>
              <span className="story-art"><PatchSVG art={p.art} /></span>
              <span className="story-name">{p.name}</span>
              <span className="story-price">{money(p.price)}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="featured">
        <header className="story-head">
          <p className="eyebrow">الأكثر طلباً</p>
          <h2>كفرات هالموسم</h2>
          <a className="link-btn" href="#/cases">كل الكفرات ‹</a>
        </header>
        <div className="case-grid">
          {topCases.map((c) => (
            <article key={c.id} className="case-card">
              <a className="case-card-visual" href={`#/p/${c.id}`} style={{ background: c.panel }}>
                <CaseArt color={c} layout={model?.layout || 'applePro'} placed={[]} patches={s.patches} />
              </a>
              <div className="case-card-body">
                <div>
                  <h3>{c.name}</h3>
                  <p className="muted small">{money(c.price)}</p>
                </div>
                <button
                  className="btn tiny"
                  onClick={() => addLine({
                    kind: 'case', refId: c.id, name: `كفر ${c.name}${model ? ` — ${model.name}` : ''}`,
                    price: c.price, qty: 1, modelId: model?.id, modelName: model?.name, colorHex: c.hex, patchIds: [],
                  })}
                >أضف</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="trust">
        <div><strong>دفع عند الاستلام</strong><span>كاش لما يوصلك، ما في دفع أونلاين.</span></div>
        <div><strong>توصيل لكل غزة</strong><span>١–٢ يوم، ومجاني فوق ١٥٠ ₪.</span></div>
        <div><strong>استبدال ٣ أيام</strong><span>إذا المقاس مش مظبوط، منبدّله.</span></div>
        <div><strong>بيشتغل بلا نت</strong><span>الطلب بينحفظ وبينبعت لما يرجع.</span></div>
      </section>
    </>
  )
}
