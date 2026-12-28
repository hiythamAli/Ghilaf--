import casesArt from '../assets/landing-cases.webp'
import patchesArt from '../assets/landing-patches.webp'
import { t, useLang } from '../lib/i18n'

// الرئيسية: لاندنق مقسوم نصين متل الأصل — كفرات | باتشات
export function Landing() {
  const [lang] = useLang()
  return (
    <section className="landing">
      <a className="landing-half landing-cases" href="#/models">
        <div className="landing-copy">
          <h1>{t('باتشات غلاف', lang)}</h1>
          <p className="landing-sub">{t('احكِ قصتك', lang)}</p>
          <span className="landing-btn">{t('تسوّق الباتشات', lang)}</span>
        </div>
        <div className="landing-art landing-art-patches">
          <img src={patchesArt} alt="باتشات مطرزة" loading="eager" />
        </div>
      </a>
      <a className="landing-half landing-patches" href="#/patches">
        <div className="landing-copy">
          <h1>{t('كفرات موبايل', lang)}</h1>
          <p className="landing-sub">{t('تميّز أكثر', lang)}</p>
          <span className="landing-btn">{t('تسوّق الكفرات', lang)}</span>
        </div>
        <div className="landing-art">
          <img src={casesArt} alt="كفرات غلاف" loading="eager" />
        </div>
      </a>

    </section>
  )
}
