import { useEffect, useState } from 'react'

// راوتر بسيط بالهاش — بيشتغل على أي هوست ساكن (GitHub Pages وأمثاله)
export function currentPath(): string {
  const h = location.hash.replace(/^#/, '')
  return h === '' ? '/' : h
}

export function navigate(to: string, replace = false) {
  const target = '#' + (to.startsWith('/') ? to : '/' + to)
  if (replace) history.replaceState(null, '', target)
  else location.hash = target
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export function useRoute() {
  const [path, setPath] = useState(currentPath())
  useEffect(() => {
    const on = () => {
      setPath(currentPath())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [pathname, queryString] = path.split('?')
  const query = new URLSearchParams(queryString || '')
  const segments = pathname.split('/').filter(Boolean)
  return { path, pathname, segments, query }
}
