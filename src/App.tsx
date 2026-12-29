import { useRoute } from './lib/router'
import { Nav } from './components/Nav'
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
      <div className="footer-brand">
        <span className="logo">غلاف<span className="logo-dot">.</span></span>
        <p className="muted small">كفرات وباتشات على ذوقك — غزة.</p>
      </div>
      <nav className="footer-links">
        <a href="#/cases">الكفرات</a>
        <a href="#/patches">الباتشات</a>
        <a href="#/pages/shipping">التوصيل</a>
        <a href="#/pages/returns">الاستبدال</a>
        <a href="#/pages/faq">أسئلة</a>
        <a href="#/pages/contact">تواصل</a>
      </nav>
      <p className="muted small footer-note">دفع عند الاستلام · توصيل لكل مناطق غزة</p>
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

  return (
    <>
      <ArtDefs />
      {!bare && <Nav />}
      {view}
      {!bare && <Footer />}
    </>
  )
}
