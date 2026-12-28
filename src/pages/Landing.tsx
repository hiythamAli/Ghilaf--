import casesArt from '../assets/landing-cases.webp'
import patchesArt from '../assets/landing-patches.webp'

// الرئيسية: لاندنق مقسوم نصين متل الأصل — كفرات | باتشات
export function Landing() {
  return (
    <section className="landing">
      <a className="landing-half landing-patches" href="#/patches">
        <div className="landing-copy">
          <h1>باتشات غلاف</h1>
          <p className="landing-sub">احكِ قصتك</p>
          <span className="landing-btn">تسوّق الباتشات</span>
        </div>
        <div className="landing-art landing-art-patches">
          <img src={patchesArt} alt="باتشات مطرزة" loading="eager" />
        </div>
      </a>
      <a className="landing-half landing-cases" href="#/cases">
        <div className="landing-copy">
          <h1>كفرات موبايل</h1>
          <p className="landing-sub">تميّز أكثر</p>
          <span className="landing-btn">تسوّق الكفرات</span>
        </div>
        <div className="landing-art">
          <img src={casesArt} alt="كفرات غلاف" loading="eager" />
        </div>
      </a>

    </section>
  )
}
