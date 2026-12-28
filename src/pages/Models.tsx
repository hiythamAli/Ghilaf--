import charcoal from '../assets/cases/charcoal.webp'
import burgundy from '../assets/cases/burgundy.webp'
import sand from '../assets/cases/sand.webp'
import navy from '../assets/cases/navy.webp'
import { t, useLang } from '../lib/i18n'

// اختيار الموديل: أربع لوحات ملوّنة بعرض الشاشة متل الأصل (#cases)
const PANELS = [
  { id: '17-pro-max', label: 'iPhone 17 Pro Max', bg: '#1F2E4E', photo: navy },
  { id: '17', label: 'iPhone 17', bg: '#7A2433', photo: burgundy },
  { id: '16', label: 'iPhone 16', bg: '#B85A17', photo: sand },
  { id: '15', label: 'iPhone 15', bg: '#1C48B8', photo: charcoal },
]

export function ModelsPage() {
  const [lang] = useLang()
  return (
    <section className="models">
      {PANELS.map((p) => (
        <a key={p.id} className="models-panel" href="#/collections/f" style={{ background: p.bg }}>
          <img src={p.photo} alt={`كفر ${p.label}`} loading="eager" />
          <h2 style={{ position: 'absolute', left: 16, bottom: 26, margin: 0 }}>{t(p.label, lang)}</h2>
        </a>
      ))}
    </section>
  )
}
