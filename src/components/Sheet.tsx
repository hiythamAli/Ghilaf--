import { useEffect, type ReactNode } from 'react'

export function Sheet({
  open, onClose, title, children, wide = false, side = false,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  wide?: boolean
  side?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className={`sheet-wrap ${side ? 'is-side' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <button className="sheet-scrim" aria-label="إغلاق" onClick={onClose} />
      <div className={`sheet ${wide ? 'is-wide' : ''}`}>
        {title && (
          <header className="sheet-head">
            <h2>{title}</h2>
            <button className="icon-btn" onClick={onClose} aria-label="إغلاق">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
            </button>
          </header>
        )}
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}
