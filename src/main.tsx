// الإنجليزية هي الافتراضية (LTR متل الأصل)، والعربي خلف مفتاح «العربية»
import { applyDom, getLang, startLangObserver } from './lib/i18n'
applyDom(getLang())

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'
import './styles/product.css'
import './styles/home.css'
import './styles/build.css'
import './styles/patches.css'
import './styles/stage.css'
import './styles/board.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
requestAnimationFrame(() => startLangObserver())
