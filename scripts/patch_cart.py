import re

p = 'src/pages/Cart.tsx'
s = open(p).read()
start = s.index('export function CartPage() {')
end = s.index('export function CheckoutPage() {')
new = '''export function CartPage() {
  const s = useStore()
  const total = cartTotal(s)
  const free = s.settings.freeOver > 0 && total >= s.settings.freeOver

  if (!s.cart.length) {
    return (
      <main className="cart-page">
        <div className="cart-empty">
          <h1>السلة فاضية</h1>
          <a className="cart-empty-btn" href="#/collections/f">ارجع للسوق</a>
        </div>
      </main>
    )
  }

  return (
    <main className="cart-page">
      <div className="cart-head">
        <h1>{countAr(s.cart.length)}</h1>
      </div>

      <div className="cart-lines">
        {s.cart.map((l) => (
          <article key={l.id} className="cart-line">
            <div className="cart-line-art">
              <LineArt kind={l.kind} refId={l.refId} />
            </div>
            <div className="cart-line-body">
              <h3>{l.name}</h3>
              {!!l.patchNames?.length && <p className="muted small">باتشات: {l.patchNames.join(' · ')}</p>}
              {l.kind === 'case' && !l.modelName && <p className="warn small">ما اخترت الموبايل — بنتصل نتأكد.</p>}
              <div className="qty">
                <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="قلّل">−</button>
                <span>{l.qty}</span>
                <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="زيد">+</button>
              </div>
            </div>
            <div className="cart-line-side">
              <span className="price">{money(l.price * l.qty)}</span>
              <button className="link-btn" onClick={() => removeLine(l.id)}>شيل</button>
            </div>
          </article>
        ))}
      </div>

      <div className="cart-summary">
        <div className="sum-row"><span>المجموع</span><span>{money(total)}</span></div>
        <div className="sum-row muted"><span>التوصيل</span><span>{free ? 'مجاني' : 'من ١٠ ₪ حسب المنطقة'}</span></div>
        <div className="sum-row total"><span>{free ? 'الإجمالي' : 'الإجمالي قبل التوصيل'}</span><span>{money(total)}</span></div>
        <button className="cart-cta" onClick={() => navigate('/checkout')}>إتمام الطلب</button>
        <p className="cart-note">دفع عند الاستلام. بنتصل نتأكد من العنوان قبل التوصيل.</p>
      </div>
    </main>
  )
}

'''
s = s[:start] + new + s[end:]
open(p, 'w').write(s)
print('cart replaced')
