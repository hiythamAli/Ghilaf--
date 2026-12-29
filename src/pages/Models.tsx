import charcoal from '../assets/cases/charcoal.webp'
import burgundy from '../assets/cases/burgundy.webp'
import sand from '../assets/cases/sand.webp'
import navy from '../assets/cases/navy.webp'
import olive from '../assets/cases/olive.webp'
import cream from '../assets/cases/cream.webp'
import { t, useLang } from '../lib/i18n'

const STICKERS = Object.values(import.meta.glob('../assets/stickers/*.png', { eager: true, import: 'default' })) as string[]

// اختيار الموبايل: أشرطة ملوّنة بعرض الشاشة متل الأصل — الاسم يسار والصورة يمين مع ستيكرات
const PANELS = [
  { id: '17-pro-max', label: 'آيفون 17 برو ماكس', sub: 'برو ماكس · برو · 17', bg: '#1F3350', photo: navy, st: [1, 6, 12] },
  { id: '17', label: 'آيفون 17', sub: 'من ١٢٦ ₪', bg: '#8E1226', photo: burgundy, st: [15, 19, 3] },
  { id: '16', label: 'آيفون 16', sub: 'من ١٤٢ ₪', bg: '#B54D08', photo: sand, st: [4, 22, 16] },
  { id: '15', label: 'آيفون 15', sub: 'من ١١٨ ₪', bg: '#1C48B8', photo: charcoal, st: [13, 25, 8] },
  { id: '14', label: 'آيفون 14', sub: 'من ١١٠ ₪', bg: '#2F4A3A', photo: olive, st: [10, 27, 5] },
  { id: '13', label: 'آيفون 13', sub: 'من ١٠٠ ₪', bg: '#8A6A3F', photo: cream, st: [11, 29, 17] },
]

export function ModelsPage() {
  const [lang] = useLang()
  return (
    <section className="picker">
      {PANELS.map((p, i) => (
        <a key={p.id} className="picker-row" href="#/collections/f" style={{ background: p.bg, animationDelay: `${i * 60}ms` }}>
          <div className="picker-name">
            <h2>{t(p.label, lang)}</h2>
            <p>{t(p.sub, lang)}</p>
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
