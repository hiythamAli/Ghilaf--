// الإنجليزية هي الافتراضية (LTR متل الأصل)، والعربي خلف مفتاح «العربية»
import { applyDom, getLang, startLangObserver } from './lib/i18n'
applyDom(getLang())

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { unlockAudio } from './lib/sound'
import './styles/global.css'
import './styles/product.css'
import './styles/home.css'
import './styles/build.css'
import './styles/patches.css'
import './styles/stage.css'
import './styles/board.css'
import './styles/account.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// مسار الصفحة على body — بعض الشاشات (قائمة الكفرات) إلها هيدر خاص متل الأصل
function setRoute() {
  const seg = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]
  document.body.dataset.route = seg || 'home'
}
addEventListener('hashchange', setRoute)
setRoute()
requestAnimationFrame(() => startLangObserver())

// فتح الصوت من أول لمسة (iOS/Safari ما يسمح غير بعد إيماءة)
addEventListener('pointerdown', () => { unlockAudio() }, { once: true })
addEventListener('touchstart', () => { unlockAudio() }, { once: true })
