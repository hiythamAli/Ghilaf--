p = 'src/App.tsx'
s = open(p).read()
start = s.index('function Footer() {')
end = s.index('export default function App() {')
new = '''function Footer() {
  const groups = [
    {
      label: 'تسوّق',
      links: [
        ['#/cases', 'الكفرات'],
        ['#/patches', 'الباتشات'],
        ['#/models', 'شو موبايلك؟'],
      ] as [string, string][],
    },
    {
      label: 'مساعدة',
      links: [
        ['#/pages/shipping-delivery', 'التوصيل'],
        ['#/pages/returns-refunds', 'الاستبدال والإرجاع'],
        ['#/pages/faqs', 'أسئلة متكررة'],
        ['#/pages/contact-us', 'تواصل معنا'],
      ] as [string, string][],
    },
    {
      label: 'السياسات',
      links: [
        ['#/pages/about-us-1', 'من نحن'],
        ['#/policies/privacy-policy', 'سياسة الخصوصية'],
        ['#/policies/terms-of-service', 'شروط الخدمة'],
      ] as [string, string][],
    },
  ]
  return (
    <footer className="footer">
      <div className="footer-acc">
        {groups.map((g) => (
          <details key={g.label}>
            <summary>{g.label}</summary>
            <div className="footer-acc-links">
              {g.links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            </div>
          </details>
        ))}
        <details>
          <summary>خليك على تواصل</summary>
          <div className="footer-acc-links">
            <p>كفرات وباتشات على ذوقك — غزة.</p>
            <form className="footer-form" onSubmit={(e) => e.preventDefault()}>
              <input placeholder="بريدك الإلكتروني" aria-label="بريدك الإلكتروني" />
              <button type="submit">اشترك</button>
            </form>
          </div>
        </details>
        <div className="footer-social">
          <a href="https://instagram.com" aria-label="إنستغرام" target="_blank" rel="noreferrer">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>
          </a>
        </div>
      </div>

      <div className="footer-cols">
        {groups.map((g) => (
          <div className="footer-col" key={g.label}>
            <h4>{g.label}</h4>
            {g.links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </div>
        ))}
        <div className="footer-col footer-news">
          <h4>خليك على تواصل</h4>
          <p>كفرات وباتشات على ذوقك — غزة.</p>
          <form className="footer-form" onSubmit={(e) => e.preventDefault()}>
            <input placeholder="بريدك الإلكتروني" aria-label="بريدك الإلكتروني" />
            <button type="submit">اشترك</button>
          </form>
        </div>
      </div>
      <div className="footer-base">
        <span>غلاف.</span>
        <span>دفع عند الاستلام · توصيل لكل مناطق غزة</span>
      </div>
    </footer>
  )
}

'''
s = s[:start] + new + s[end:]
open(p, 'w').write(s)
print('footer replaced')
