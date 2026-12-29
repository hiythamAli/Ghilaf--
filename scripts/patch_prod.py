import re

p = 'src/pages/Shop.tsx'
s = open(p).read()
start = s.index('  if (color) {')
end = s.index('  if (patch) {')

new = '''  if (color) {
    const apple = s.models.filter((m) => m.brand === 'apple')
    const quick = apple.slice(0, 4)
    const total = color.price + (magsafe ? MAGSAFE_EXTRA : 0)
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

          <h1 className="pp-title">كفر {color.name}</h1>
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
            <legend>اللون: {color.name}</legend>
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
            <p>
              كفر غلاف المخملي بيجمع الشكل والحماية: خامة قماش مخملي مبطّنة، هيكل بولي كربونات جوّاه بيمتص
              الصدمات، وحواف مرتفعة ١.٢ مم بتحمي الكاميرا والشاشة.
            </p>
            <ul>
              <li>فتحات كاميرا وأزرار مضبوطة على كل موديل، مش مقاس عام.</li>
              <li>قماش مخملي ما بيلمّع ولا بيترك بصمات.</li>
              <li>بيشتغل مع الشاحن اللاسلكي، ونسخة MagSafe بتمسك أقوى.</li>
              <li>بتقدر تركّب عليه باتشات وتغيّرها وقت ما بدك.</li>
            </ul>
          </div>

          <div className="pp-acc">
            <details><summary>كيف بيشتغل؟</summary><p>اختار الموديل واللون، وبعدها بتقدر تضيف باتشات على الكفر من صفحة التركيب.</p></details>
            <details><summary>التوصيل والدفع</summary><p>توصيل ١–٢ يوم لكل مناطق غزة، والدفع كاش عند الاستلام.</p></details>
          </div>
        </div>

        <div className="pp-bar">
          <span className="pp-bar-price">{money(total)}</span>
          <button className={`pp-bar-cta ${model ? 'ready' : ''}`} onClick={cta}>
            {added ? 'انضاف ✓' : model ? 'أضف للسلة' : 'اختار الموديل أول'}
          </button>
        </div>

        <ModelPicker open={picker} onClose={() => setPicker(false)} />
      </main>
    )
  }

'''
s = s[:start] + new + s[end:]
open(p, 'w').write(s)
print('replaced', len(new))
