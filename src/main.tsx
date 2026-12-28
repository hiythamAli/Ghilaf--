// إصلاح عرض الصفحة داخل إطار الملف المستضيف: بعض المتصفحات تحسب عرض الإطار مقسوماً على كثافة الشاشة
;(function fixHostedViewport() {
  try {
    const w = window.innerWidth
    const sw = window.screen && window.screen.width ? window.screen.width : 0
    const dpr = window.devicePixelRatio || 1
    if (w && sw && w < 500 && w < sw * 0.8 && dpr > 1.2) {
      let m = document.querySelector('meta[name="viewport"]') as HTMLMetaElement | null
      if (!m) {
        m = document.createElement('meta')
        m.name = 'viewport'
        document.head.appendChild(m)
      }
      m.setAttribute('content', `width=${sw}, initial-scale=1, viewport-fit=cover`)
    }
  } catch {
    /* ignore */
  }
})()

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
