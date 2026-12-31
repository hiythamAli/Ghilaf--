import { useEffect, useState } from 'react'
import { useRoute } from './lib/router'
import { Announce } from './components/Announce'
import { Nav } from './components/Nav'
import { NavHome } from './components/NavHome'
import { Home } from './pages/Home'
import { ArtDefs } from './components/PatchArt'
import { CasesPage, PatchesPage, ProductPage, SearchResultsPage } from './pages/Shop'
import { CartPage, CheckoutPage, OrderPage } from './pages/Cart'
import { SearchPage } from './pages/Search'
import { ModelsPage } from './pages/Models'
import { BuildPage } from './pages/Build'
import { PatchShopPage } from './pages/PatchShop'
import { StagePage } from './pages/Stage'
import { BoardPage } from './pages/Board'
import { AdminPage } from './pages/Admin'
import { AccountPage } from './pages/Account'
import { MerchantPage } from './pages/Merchant'
import { PlansPage } from './pages/Plans'
import { StoresPage, StoreBoardPage } from './pages/Stores'
import { setActiveStore } from './lib/store'
import { AboutPage, ContactPage, FaqPage, ReturnsPage, ShippingPage, PolicyPage } from './pages/Static'

function Footer() {
  const [mail, setMail] = useState('')
  const [joined, setJoined] = useState(() => { try { return !!localStorage.getItem('gh.newsletter') } catch { return false } })
  const join = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) return
    try { localStorage.setItem('gh.newsletter', mail.trim()) } catch { /* ignore */ }
    setJoined(true)
  }
  const newsForm = joined
    ? <p className="footer-joined">تمام، صرت معنا ✓</p>
    : (
      <form className="footer-form" onSubmit={join}>
        <input type="email" required value={mail} onChange={(e) => setMail(e.target.value)} placeholder="بريدك الإلكتروني" aria-label="بريدك الإلكتروني" />
        <button type="submit">اشترك</button>
      </form>
    )
  const groups = [
    {
      label: 'تسوّق',
      links: [
        ['#/cases', 'الكفرات'],
        ['#/patches', 'الباتشات'],
        ['#/models', 'شو موبايلك؟'],
        ['#/stores', 'المتاجر'],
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
            {newsForm}
          </div>
        </details>
        <div className="footer-social">
          <a href="https://instagram.com/hithmstudio" aria-label="إنستغرام" target="_blank" rel="noreferrer">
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
          {newsForm}
        </div>
      </div>
      <div className="footer-base">
        <span>غلاف.</span>
        <span>كفرات وباتشات على ذوقك · غزة</span>
      </div>
    </footer>
  )
}

export default function App() {
  const { segments, pathname, query } = useRoute()
  const [first, second] = segments
  // واجهة التاجر: #/s/<slug> أو ?store=<slug> — الكتالوج بيصير منتجاته + الافتراضي
  const storeSlug = first === 's' && second ? second : query.get('store') || new URLSearchParams(location.search).get('store')
  useEffect(() => { if (storeSlug) setActiveStore(storeSlug) }, [storeSlug])

  let view = <Home />
  if (first === 's') view = <Home />
  else if (first === 'cases') view = <CasesPage />
  else if (first === 'models') view = <ModelsPage />
  else if (first === 'stage') view = <StagePage />
  else if (first === 'build') view = <BuildPage />
  else if (first === 'board') view = <BoardPage />
  // مسارات الأصل
  else if (first === 'collections') view = second === 'shop-patches' ? <PatchesPage /> : <CasesPage />
  else if (first === 'policies') {
    const map: Record<string, string> = {
      'privacy-policy': 'privacy', 'refund-policy': 'refund', 'shipping-policy': 'shipping', 'terms-of-service': 'terms',
    }
    view = <PolicyPage kind={map[second || 'privacy-policy'] || 'privacy'} />
  }
  else if (first === 'patches') view = <PatchShopPage />
  else if (first === 'p' && second) view = <ProductPage id={second} />
  else if (first === 'search') view = <SearchResultsPage />
  else if (first === 'cart') view = <CartPage />
  else if (first === 'checkout') view = <CheckoutPage />
  else if (first === 'order' && second) view = <OrderPage id={second} />
  else if (first === 'admin') view = <AdminPage />
  else if (first === 'account') view = <AccountPage />
  else if (first === 'merchant') view = <MerchantPage section={second === 'products' || second === 'wallet' || second === 'orders' ? second : 'overview'} />
  else if (first === 'plans') view = <PlansPage />
  else if (first === 'stores') view = second ? <StoreBoardPage slug={second} /> : <StoresPage />
  else if (first === 'pages') {
    view = second === 'about' || second === 'about-us-1' ? <AboutPage />
      : second === 'shipping' || second === 'shipping-delivery' ? <ShippingPage />
      : second === 'returns' || second === 'returns-refunds' ? <ReturnsPage />
      : second === 'faq' || second === 'faqs' ? <FaqPage />
      : <ContactPage />
  }

  const bare = first === 'board' || first === 'patches'
  useEffect(() => { document.body.dataset.route = first || 'home' }, [first])
  const homeShell = !first || first === 'home' || first === 'models' || first === 'stage'
  const bareBuild = first === 'build'

  return (
    <>
      <ArtDefs />
      {!bare && !bareBuild && !homeShell && first && <Announce />}
      {!bare && (homeShell ? <NavHome onMenu={() => { location.hash = '#/pages/about-us-1' }} /> : <Nav />)}
      {bare || bareBuild ? view : <div className="page-enter" key={pathname}>{view}</div>}
      {!bare && !bareBuild && !homeShell && <Footer />}
    </>
  )
}
