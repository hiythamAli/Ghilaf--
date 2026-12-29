// الملف المستضيف يولّد index.html خاص فيه، فمنثبّت اتجاه الصفحة واللغة من هون
document.documentElement.setAttribute('dir', 'rtl')
document.documentElement.setAttribute('lang', 'ar')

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
