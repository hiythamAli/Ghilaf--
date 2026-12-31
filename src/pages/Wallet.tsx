import { useState } from 'react'
import { requestWithdraw, useStore, walletBalance, walletTxnsOf } from '../lib/store'
import { money } from '../lib/format'

// محفظة الحساب/البائع: رصيد متاح + معلّق بانتظار تأكيد الدفع + سجل معاملات + طلب سحب
export function WalletSection({ wallet, merchantId, title = 'محفظتي' }: { wallet: string; merchantId?: string; title?: string }) {
  const s = useStore()
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState('')
  const bal = walletBalance(s, wallet)
  const txns = walletTxnsOf(s, wallet)
  return (
    <section className="account-card" id="m-wallet">
      <h2>{title}</h2>
      <div className="merchant-stats">
        <div><b>{money(bal.available)}</b><span>الرصيد المتاح</span></div>
        <div><b>{money(bal.pending)}</b><span>معلّق — بانتظار تأكيد الدفع</span></div>
        <div><b>{money(bal.held)}</b><span>طلبات سحب قيد التنفيذ</span></div>
        <div><b>{txns.length}</b><span>معاملة</span></div>
      </div>
      <p className="account-note">لما يتأكد طلبك ويندفع عند الاستلام، بينضاف مبلغه لمحفظتك تلقائيًا، مخصوم منه عمولة باقتك (بتظهر بسجل المعاملات). الطلبات المقسمة بين بائعين بينضاف كل جزء لصاحبه.</p>
      <div className="merchant-form">
        <label>مبلغ السحب ₪<input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" placeholder="مثال: 100" /></label>
        <button className="btn account-submit" disabled={bal.available <= 0} onClick={() => {
          const ok = requestWithdraw(wallet, Number(amount), merchantId)
          setMsg(ok ? 'تمام، سجلنا طلب السحب ✓ بنتواصل معك للتحويل.' : 'المبلغ أكبر من رصيدك المتاح.')
          if (ok) setAmount('')
        }}>اطلب سحب</button>
        {msg && <p className="account-msg" role="alert">{msg}</p>}
      </div>
      {txns.length === 0 ? <p>ما في معاملات بعد.</p> : (
        <ul className="account-orders">
          {txns.map((t) => (
            <li key={t.id}>
              <span>{t.note}<br /><small>{new Date(t.at).toLocaleDateString('ar')} · {t.status === 'confirmed' ? 'مؤكدة' : t.status === 'requested' ? 'طلب سحب' : 'معلّقة'}</small></span>
              <span style={{ color: t.amount >= 0 ? '#1E7A46' : '#B3261E', fontWeight: 700 }}>{t.amount >= 0 ? '+' : ''}{money(t.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
