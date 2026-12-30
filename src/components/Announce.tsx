import { useEffect, useState } from 'react'
import { useLang } from '../lib/i18n'

// شريط إعلانات بنفس مكان الأصل — نصوص حقيقية عن المتجر فقط
const MSGS: [string, string][] = [
  ['كفرات وباتشات — غلاف', 'GHILAF — cases and patches'],
  ['كفرك، على ذوقك', 'Stick your story'],
]

export function Announce() {
  const [lang] = useLang()
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % MSGS.length), 5000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="announce" role="region" aria-label="إعلانات المتجر">
      <button className="announce-arrow" onClick={() => setI((v) => (v - 1 + MSGS.length) % MSGS.length)} aria-label="السابق">‹</button>
      <span className="announce-t">{lang === 'ar' ? MSGS[i][0] : MSGS[i][1]}</span>
      <button className="announce-arrow" onClick={() => setI((v) => (v + 1) % MSGS.length)} aria-label="التالي">›</button>
    </div>
  )
}
