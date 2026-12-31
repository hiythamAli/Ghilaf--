import { useEffect, useState } from 'react'
import { PLANS, merchantOf, planOf, setMerchantPlan, setPendingPlan, type Plan, type PlanId } from '../lib/store'
import { currentAccount, type Account } from '../lib/supabase'

// صفحة الترحيب والباقات #/plans — مدخل الانضمام لقائمة البائعين
export function PlansPage() {
  const [acc, setAcc] = useState<Account | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => { currentAccount().then((a) => { setAcc(a); setReady(true) }) }, [])
  const mine = acc ? merchantOf(acc.email) : undefined
  const current: PlanId | undefined = mine ? planOf(mine).id : undefined

  const choose = (plan: Plan) => {
    if (mine && acc) {
      setMerchantPlan(acc.email, plan.id)
      setPendingPlan(null)
      location.hash = '#/merchant'
      return
    }
    setPendingPlan(plan.id)
    location.hash = acc ? '#/merchant' : '#/account'
  }

  return (
    <main className="plans-page">
      <section className="plans-hero">
        <span className="plans-eyebrow">قائمة البائعين · غلاف</span>
        <h1>أهلًا فيك بغلاف.<br /><em>بيع ستيكراتك وكفراتك</em><br />لزباين غزة كلها.</h1>
        <p>حسابك واحد للكل: اختر باقتك، سجّل متجرك بدقيقتين، وبلّش تضيف منتجاتك.
          طلبات زباينك بتوصلك واتساب، وفلوسك بتنزل بمحفظتك على الموقع.</p>
        <div className="plans-hero-points">
          <span>✓ بدون رأس مال</span><span>✓ أول شهر برو مجانًا</span><span>✓ إلغاء بأي وقت</span>
        </div>
      </section>

      <section className="plans-grid" aria-label="باقات البائعين">
        {PLANS.map((plan) => (
          <article key={plan.id} className={`plan-card plan-${plan.id}${current === plan.id ? ' is-current' : ''}`}>
            {plan.id === 'business' && <span className="plan-ribbon">الأكثر طلبًا</span>}
            {plan.id === 'pro' && <span className="plan-badge">أول شهر مجانًا</span>}
            <header>
              <span className="plan-latin">{plan.latin}</span>
              <h2>{plan.name}</h2>
              <p>{plan.tagline}</p>
            </header>
            <div className="plan-price">
              {plan.price === 0
                ? <><b>₪0</b><span>للأبد</span></>
                : <><b>₪{plan.price}</b><span>/ شهر{plan.id === 'pro' ? ' — بعد الشهر المجاني' : ''}</span></>}
            </div>
            <div className="plan-commission">
              {plan.commission === 0
                ? <>عمولة <b>٠٪</b> — كل ربحك إلك</>
                : <>عمولة <b>{Math.round(plan.commission * 100)}٪</b> على المبيعات بس</>}
            </div>
            <ul>
              {plan.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <button className="btn plan-cta" disabled={!ready || current === plan.id} onClick={() => choose(plan)}>
              {current === plan.id ? 'باقتك الحالية ✓' : mine ? `بدّل لباقة ${plan.name}` : `اختر ${plan.name} وبلّش`}
            </button>
          </article>
        ))}
      </section>

      <section className="plans-faq">
        <div><h3>كيف بتوصلني فلوسي؟</h3><p>كل طلب بينزل بمحفظتك على الموقع بعد تأكيد الدفع عند الاستلام، مخصوم منه عمولة باقتك بس. وبتطلب سحب بأي وقت.</p></div>
        <div><h3>شو بصير إذا وصلت حد الستيكرات؟</h3><p>بالمجانية حدّك ١٥ ستيكر. إذا وصلته، رقّي لبرو أو بزنس وبيصيروا غير محدودين فورًا.</p></div>
        <div><h3>بقدر أبدّل باقتي؟</h3><p>أي وقت، من هالصفحة نفسها. العمولة الجديدة بتتطبق على الطلبات اللي بعد التبديل.</p></div>
      </section>
    </main>
  )
}
