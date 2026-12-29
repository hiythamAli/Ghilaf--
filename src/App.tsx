import { useRoute } from './lib/router'
import { Nav } from './components/Nav'
import { NavHome } from './components/NavHome'
import { Home } from './pages/Home'
import { ArtDefs } from './components/PatchArt'
import { CasesPage, PatchesPage, ProductPage } from './pages/Shop'
import { CartPage, CheckoutPage, OrderPage } from './pages/Cart'
import { SearchPage } from './pages/Search'
import { ModelsPage } from './pages/Models'
import { StagePage } from './pages/Stage'
import { BoardPage } from './pages/Board'
import { AdminPage } from './pages/Admin'
import { AboutPage, ContactPage, FaqPage, ReturnsPage, ShippingPage, PolicyPage } from './pages/Static'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-cols">
        <div className="footer-col">
          <h4>تسوّق</h4>
          <a href="#/cases">الكفرات</a>
          <a href="#/patches">الباتشات</a>
          <a href="#/models">شو موبايلك؟</a>
        </div>
        <div className="footer-col">
          <h4>مساعدة</h4>
          <a href="#/pages/shipping-delivery">التوصيل</a>
          <a href="#/pages/returns-refunds">الاستبدال والإرجاع</a>
          <a href="#/pages/faqs">أسئلة متكررة</a>
          <a href="#/pages/contact-us">تواصل معنا</a>
        </div>
        <div className="footer-col">
          <h4>عن غلاف</h4>
          <a href="#/pages/about-us-1">من نحن</a>
          <a href="#/policies/privacy-policy">سياسة الخصوصية</a>
          <a href="#/policies/terms-of-service">شروط الخدمة</a>
        </div>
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

export default function App() {
  const { segments } = useRoute()
  const [first, second] = segments

  let view = <Home />
  if (first === 'cases') view = <CasesPage />
  else if (first === 'models') view = <ModelsPage />
  else if (first === 'stage') view = <StagePage />
  else if (first === 'board') view = <BoardPage />
  // مسارات الأصل
  else if (first === 'collections') view = second === 'shop-patches' ? <PatchesPage /> : <CasesPage />
  else if (first === 'policies') {
    const map: Record<string, string> = {
      'privacy-policy': 'privacy', 'refund-policy': 'refund', 'shipping-policy': 'shipping', 'terms-of-service': 'terms',
    }
    view = <PolicyPage kind={map[second || 'privacy-policy'] || 'privacy'} />
  }
  else if (first === 'patches') view = <PatchesPage />
  else if (first === 'p' && second) view = <ProductPage id={second} />
  else if (first === 'search') view = <SearchPage />
  else if (first === 'cart') view = <CartPage />
  else if (first === 'checkout') view = <CheckoutPage />
  else if (first === 'order' && second) view = <OrderPage id={second} />
  else if (first === 'admin') view = <AdminPage />
  else if (first === 'pages') {
    view = second === 'about' || second === 'about-us-1' ? <AboutPage />
      : second === 'shipping' || second === 'shipping-delivery' ? <ShippingPage />
      : second === 'returns' || second === 'returns-refunds' ? <ReturnsPage />
      : second === 'faq' || second === 'faqs' ? <FaqPage />
      : <ContactPage />
  }

  const bare = first === 'board'
  const homeShell = segments.length === 0 || first === 'models' || first === 'stage'

  return (
    <>
      <ArtDefs />
      {!bare && (homeShell ? <NavHome onMenu={() => { location.hash = '#/pages/about-us-1' }} /> : <Nav />)}
      {view}
      {!bare && <Footer />}
    </>
  )
}
