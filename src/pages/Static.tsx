import { money } from '../lib/format'
import { zones } from '../data/catalog'
import { useStore } from '../lib/store'

const shell = (title: string, eyebrow: string, body: JSX.Element) => (
  <main className="page narrow">
    <header className="page-head">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
    </header>
    {body}
  </main>
)

export function AboutPage() {
  return shell('من نحن', 'غلاف', (
    <div className="prose">
      <p>غلاف مشروع صغير من غزة، بيعمل كفرات جوال وباتشات على ذوق الناس. الفكرة بسيطة: كفر ما بيشبه غيرك، وباتش بيحكي شي عنك.</p>
      <p>بنشتغل على الأجهزة اللي منتشرة بغزة — من الآيفون لأرخص أجهزة السوق — وبنعرض بس المقاسات اللي عندنا فعلاً، عشان ما نضيّع وقتك.</p>
      <p>كل باتش بينقص وبيتخيّط عندنا، والكفر بينزل مركّب وجاهز. وإذا الجهاز مش موجود، بنجيبه لك بالطلب.</p>
    </div>
  ))
}

export function ShippingPage() {
  const s = useStore()
  return shell('التوصيل', 'الشحن', (
    <div className="prose">
      <p>بنوصّل لكل مناطق غزة. التوصيل بينحسب حسب المنطقة، وفوق {money(s.settings.freeOver)} بيكون مجاني.</p>
      <table className="table">
        <thead><tr><th>المنطقة</th><th>المدة</th><th>التوصيل</th></tr></thead>
        <tbody>
          {zones.map((z) => (
            <tr key={z.id}><td>{z.name}</td><td>{z.days}</td><td>{money(z.fee)}</td></tr>
          ))}
          <tr><td>استلام من نقطة</td><td>نفس اليوم</td><td>مجاني</td></tr>
        </tbody>
      </table>
      <p className="muted">أوقات التوصيل تقديرية، وبتتأثر بالظروف على الأرض. إذا صار تأخير بنتصل ونبلّغك.</p>
    </div>
  ))
}

export function ReturnsPage() {
  return shell('الاستبدال والإرجاع', 'السياسة', (
    <div className="prose">
      <p>عندك ٣ أيام من الاستلام تستبدل أو ترجّع، بشرط الكفر يكون بحالته وما مستعمل.</p>
      <p>إذا الكفر مش مطابق لجهازك، التبديل علينا. إذا الباتش انلزق على الكفر ما بينرجع.</p>
      <p>للتواصل: من صفحة «تواصل معنا» أو على الواتساب، ومعك رقم الطلب.</p>
    </div>
  ))
}

export function FaqPage() {
  return shell('أسئلة متكررة', 'مساعدة', (
    <div className="prose">
      <dl className="faq">
        <dt>كيف بعرف إذا الكفر بيطلع لموبايلی؟</dt>
        <dd>اكتب اسم جهازك في صفحة «شو موبايلك؟» وبنعرض لك المقاسات المتوفرة. إذا مش موجود، اطلبه وبنجيبه.</dd>
        <dt>الباتشات بتنلزق ولا بتنخيط؟</dt>
        <dd>فيها لاصق من ورا، وبتقدر تخيطها كمان. الباتشات بتوصل مركّبة على الكفر إذا طلبتها معه.</dd>
        <dt>بدفع كيف؟</dt>
        <dd>دفع عند الاستلام — كاش لما يوصلك. ما في دفع أونلاين.</dd>
        <dt>النت بيقطع عندي، بيضيع الطلب؟</dt>
        <dd>لأ. الطلب بينحفظ على جهازك وبينبعت أول ما يرجع النت، وبيطلع لك تنبيه إنه لسا ما انبعت.</dd>
        <dt>بتوصّلوا لكل غزة؟</dt>
        <dd>إي، لكل المناطق المذكورة بصفحة التوصيل. إذا منطقتك مش موجودة، احكيلنا على الواتساب.</dd>
      </dl>
    </div>
  ))
}

export function ContactPage() {
  const s = useStore()
  const wa = s.settings.whatsapp ? `https://wa.me/${s.settings.whatsapp.replace(/[^\d]/g, '')}` : ''
  return shell('تواصل معنا', 'خدمة الزبائن', (
    <div className="prose">
      <p>أسرع طريقة الواتساب. بنرد من ٩ الصبح لـ ٨ بالليل.</p>
      {wa
        ? <p><a className="btn primary" href={wa} target="_blank" rel="noreferrer">افتح الواتساب</a></p>
        : <p className="note-box">رقم المتجر بينضاف من لوحة التاجر ← الإعدادات.</p>}
      <p className="muted">غزة — {s.settings.pickupNote}</p>
    </div>
  ))
}

const POLICY_TEXT: Record<string, { title: string; body: string[] }> = {
  privacy: {
    title: 'سياسة الخصوصية',
    body: [
      'منجمع بس اللي محتاجينه لتوصيل طلبك: الاسم، رقم الموبايل، ومنطقة التوصيل.',
      'ما منشارك بياناتك مع أي طرف تالت غير شركة التوصيل اللي بتوصّل الطلب.',
      'الطلبات بتنحفظ عندنا على جهازك إذا النت مقطوع، وبتنرفع لما يرجع النت.',
    ],
  },
  terms: {
    title: 'شروط الخدمة',
    body: [
      'الطلب بيعتبر مؤكد لما نتواصل معك ونثبّت المقاس واللون.',
      'الدفع عند الاستلام كاش فقط، ما في دفع أونلاين.',
      'الأسعار بالشيكل وممكن تتغير بدون إشعار، بس سعر طلبك بيثبت وقت التأكيد.',
    ],
  },
  refund: {
    title: 'سياسة الاسترجاع',
    body: [
      'الاستبدال متاح ٣ أيام من الاستلام إذا الكفر مش مستعمل وبحالته.',
      'إذا الكفر فيه عيب من عندنا، منستبدله أو منرجّع المبلغ كامل.',
      'الباتشات المخصّصة (اللي عليها اسم أو تصميم خاص) ما بترجع.',
    ],
  },
  shipping: {
    title: 'سياسة التوصيل',
    body: [
      'منوصّل لكل مناطق غزة: الشمال، غزة، الوسطى، خانيونس، ورفح.',
      'مدة التوصيل ١–٤ أيام عمل حسب المنطقة.',
      'التوصيل مجاني فوق ١٥٠ ₪، وإلا رسوم حسب المنطقة.',
    ],
  },
}

export function PolicyPage({ kind }: { kind: string }) {
  const doc = POLICY_TEXT[kind] || POLICY_TEXT.privacy
  return (
    <main className="page">
      <h1>{doc.title}</h1>
      <div className="prose">
        {doc.body.map((line, i) => <p key={i}>{line}</p>)}
      </div>
    </main>
  )
}
