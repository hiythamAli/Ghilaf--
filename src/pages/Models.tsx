import charcoal from '../assets/cases/charcoal.webp'
import burgundy from '../assets/cases/burgundy.webp'
import sand from '../assets/cases/sand.webp'
import navy from '../assets/cases/navy.webp'
import olive from '../assets/cases/olive.webp'
import cream from '../assets/cases/cream.webp'
import { t, useLang } from '../lib/i18n'
import { selectModel } from '../lib/store'
import { useState } from 'react'

import { STICKERS } from '../data/stickers'

// اختيار الموبايل: أشرطة ملوّنة بعرض الشاشة متل الأصل — الاسم يسار والصورة يمين مع ستيكرات
const PANELS = [
  { id: 'apple-iphone-17-pro-max', label: 'آيفون ١٧ برو ماكس', labelEn: 'iPhone 17 Pro Max', sub: 'من ٢١٨ ₪', subEn: 'From ₪218', bg: '#6E1024', photo: navy, st: [1, 6, 12] },
  { id: 'apple-iphone-17-pro', label: 'آيفون ١٧ برو', labelEn: 'iPhone 17 Pro', sub: 'من ١٤٣ ₪', subEn: 'From ₪143', bg: '#D93321', photo: burgundy, st: [15, 19, 3] },
  { id: 'apple-iphone-17', label: 'آيفون ١٧', labelEn: 'iPhone 17', sub: 'من ١٢٦ ₪', subEn: 'From ₪126', bg: '#1D5FD0', photo: sand, st: [4, 22, 16] },
  { id: 'apple-iphone-16-pro-max', label: 'آيفون ١٦ برو ماكس', labelEn: 'iPhone 16 Pro Max', sub: 'من ١٤٢ ₪', subEn: 'From ₪142', bg: '#10254A', photo: charcoal, st: [13, 25, 8] },
]

export function ModelsPage() {
  const [lang] = useLang()
  const [go, setGo] = useState<string | null>(null)
  const enter = (id: string) => {
    if (go) return
    setGo(id)
    selectModel(id)
    try { sessionStorage.setItem('ghilaf.pickcolor', '1'); sessionStorage.setItem('ghilaf.fade', PANELS.find((x) => x.id === id)?.bg || '') } catch { /* ignore */ }
    window.setTimeout(() => { window.location.hash = '#/build' }, 620)
  }
  return (
    <section className="picker">
      {go && <div className={`picker-fade on bg-${PANELS.findIndex((p) => p.id === go)}`} aria-hidden />}
      {PANELS.map((p, i) => (
        <a key={p.id} className={`picker-row${go === p.id ? ' go' : ''}`} href="#/build" onClick={(e) => { e.preventDefault(); enter(p.id) }} style={{ background: p.bg, animationDelay: `${i * 60}ms` }}>
          <div className="picker-name">
            <h2>{lang === 'ar' ? p.label : p.labelEn}</h2>
            <p>{lang === 'ar' ? p.sub : p.subEn}</p>
          </div>
          <div className="picker-case">
            <img className="pc" src={p.photo} alt={`كفر ${p.label}`} />
            {p.st.map((k, j) => (
              <img key={j} className={`pst pst-${j}`} src={STICKERS[k % STICKERS.length]} alt="" />
            ))}
          </div>
        </a>
      ))}
    </section>
  )
}
