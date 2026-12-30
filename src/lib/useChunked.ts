import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * عرض على دفعات: بنرندر أول دفعة بس، وكل ما قرب المستخدم من آخر
 * الشبكة (sentinel) بنزيد دفعة. هيك لو صاروا آلاف الستيكرات الصفحة
 * ما بتثقل — لا DOM كبير ولا صور بتنزل كلها مرة وحدة.
 * resetKey: أي تغيير (فلتر/بحث/تصنيف) بيرجعنا لأول دفعة.
 */
export function useChunked(total: number, chunk = 48, resetKey: unknown = '') {
  const [count, setCount] = useState(chunk)
  const io = useRef<IntersectionObserver | null>(null)

  useEffect(() => { setCount(chunk) }, [chunk, resetKey])

  const more = useCallback(() => {
    setCount((c) => (c >= total ? c : c + chunk))
  }, [chunk, total])

  // ref callback للعنصر الأخير بالشبكة — بينحط بعد آخر عنصر معروض
  const sentinel = useCallback((el: HTMLElement | null) => {
    io.current?.disconnect()
    io.current = null
    if (!el || typeof IntersectionObserver === 'undefined') return
    io.current = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) more() },
      { rootMargin: '600px' },
    )
    io.current.observe(el)
  }, [more])

  useEffect(() => () => io.current?.disconnect(), [])

  return { count: Math.min(count, total), sentinel, more, hasMore: count < total }
}
