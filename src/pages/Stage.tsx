import { useMemo, useState } from 'react'
import burgundy from '../assets/cases/burgundy.webp'
import charcoal from '../assets/cases/charcoal.webp'
import sand from '../assets/cases/sand.webp'
import navy from '../assets/cases/navy.webp'
import olive from '../assets/cases/olive.webp'
import cream from '../assets/cases/cream.webp'
import { PatchSVG } from '../components/PatchArt'
import { money } from '../lib/format'
import { t, useLang } from '../lib/i18n'
import { addLine, findColor, useStore } from '../lib/store'

// الحالة الثالثة للهوم: كفر واحد على المسرح، باتشات على جنبه، وسعر.
// نفس بنية الأصل: لوحة ملوّنة فيها الكفر، وعمود نص فيه العنوان ودرج الباتشات.

const PHOTO: Record<string, string> = { burgundy, charcoal, sand, navy, olive, cream }

export function StagePage() {
  const [lang] = useLang()
  const s = useStore()
  const [colorId, setColorId] = useState(s.colors[0]?.id || 'burgundy')
  const [picked, setPicked] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const color = findColor(s, colorId) || s.colors[0]
  const model = s.models.find((m) => m.id === s.modelId)
  const photo = PHOTO[color?.id || ''] || burgundy

  const patchSum = useMemo(
    () => picked.reduce((n, id) => n + (s.patches.find((p) => p.id === id)?.price || 0), 0),
    [picked, s.patches],
  )
  const total = (color?.price || 0) + patchSum

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]))

  const addToBag = () => {
    if (!color) return
    const names = picked.map((id) => s.patches.find((p) => p.id === id)?.name || '').filter(Boolean)
    addLine({
      kind: 'case',
      refId: color.id,
      name: `كفر ${color.name}${model ? ` — ${model.name}` : ''}${names.length ? ` + ${names.length} باتش` : ''}`,
      price: total,
      qty: 1,
      modelId: model?.id,
      modelName: model?.name,
      colorHex: color.hex,
      patchIds: picked,
      patchNames: names,
    })
    location.hash = '#/cart'
  }

  return (
    <section className="stage-page">
      <div className="stage-panel" style={{ background: color?.panel || '#EBCFD2' }}>
        <div className="stage-case">
          <img src={photo} alt={`كفر ${color?.name || ''}`} />
          {picked.map((id, i) => {
            const p = s.patches.find((x) => x.id === id)
            if (!p) return null
            const spots = [
              { top: '34%', left: '38%', size: 92, rot: -7 },
              { top: '52%', left: '30%', size: 84, rot: 6 },
              { top: '44%', left: '58%', size: 78, rot: 12 },
            ]
            const sp = spots[i % spots.length]
            return (
              <span
                key={id}
                className="stage-patch"
                style={{ top: sp.top, left: sp.left, width: sp.size, height: sp.size, rotate: `${sp.rot}deg` }}
              >
                <PatchSVG art={p.art} className="stage-patch-art" />
              </span>
            )
          })}
        </div>

        <button className="stage-slot" onClick={() => (location.hash = '#/cases')} aria-label={t('أضف كفر تاني', lang)}>
          <span className="stage-slot-plus">+</span>
          <span className="stage-slot-label">{t('أضف كفر', lang)}</span>
        </button>

        <div className="stage-total">
          <span className="stage-total-label">{t('الكفر فقط', lang)}</span>
          <strong className="stage-total-price">{money(total)}</strong>
        </div>

        <button className="stage-bag" onClick={addToBag} aria-label={t('أضف للسلة', lang)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6 8h12l-1 12H7L6 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            <path d="M12 12v4M10 14h4" />
          </svg>
        </button>
      </div>

      <div className="stage-copy">
        <div className="stage-pills">
          <a className="stage-pill" href="#/models">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M14 6l-6 6 6 6" />
            </svg>
            {t('رجوع', lang)}
          </a>
          <span className="stage-pill">{`${model ? model.name : '17 Pro'}، MagSafe`}</span>
        </div>

        <h1 className="stage-title">
          {t('احكِ', lang)} <em>{t('قصتك', lang)}</em>
        </h1>

        <div className="stage-tray">
          <div className="stage-tray-chips">
            {s.patches.slice(0, 3).map((p, i) => (
              <span key={p.id} className={`stage-chip c${i}`}>
                <PatchSVG art={p.art} className="stage-chip-art" />
              </span>
            ))}
          </div>
          <button className="stage-tray-btn" onClick={() => setOpen(true)}>
            {picked.length ? t(`أضف باتشات (${picked.length})`, lang) : t('أضف باتشات', lang)}
          </button>
        </div>

        <p className="stage-note">
          {t('اضغط «أضف باتشات» وتختار اللي يعجبك.', lang)}
          <br />
          <span className="stage-note-hi">{t('توصيل مجاني فوق 150 ₪', lang)}</span>
        </p>

        <div className="stage-colors">
          {s.colors.map((c) => (
            <button
              key={c.id}
              className={`stage-dot${c.id === colorId ? ' on' : ''}`}
              style={{ background: c.hex }}
              onClick={() => setColorId(c.id)}
              aria-label={c.name}
            />
          ))}
        </div>
      </div>

      {open && (
        <div className="stage-sheet" onClick={() => setOpen(false)}>
          <div className="stage-sheet-in" onClick={(e) => e.stopPropagation()}>
            <div className="stage-sheet-head">
              <h2>{t('اختار باتشاتك', lang)}</h2>
              <button className="stage-sheet-x" onClick={() => setOpen(false)} aria-label={t('سكّر', lang)}>
                ✕
              </button>
            </div>
            <p className="stage-sheet-sub">{t('حتى 3 باتشات على الكفر. اضغط لتضيف أو تشيل.', lang)}</p>
            <div className="stage-sheet-grid">
              {s.patches.map((p) => (
                <button
                  key={p.id}
                  className={`stage-sheet-item${picked.includes(p.id) ? ' on' : ''}`}
                  onClick={() => toggle(p.id)}
                >
                  <PatchSVG art={p.art} className="stage-sheet-art" />
                  <span className="stage-sheet-name">{p.name}</span>
                  <span className="stage-sheet-price">{money(p.price)}</span>
                </button>
              ))}
            </div>
            <div className="stage-sheet-foot">
              <span>{money(total)}</span>
              <button className="btn" onClick={() => setOpen(false)}>
                {t('تم', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
