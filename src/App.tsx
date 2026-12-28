import { useRoute } from './lib/router'
import { Nav } from './components/Nav'
import { Builder } from './components/Builder'
import { ArtDefs } from './components/PatchArt'
import { CasesPage, PatchesPage, ProductPage } from './pages/Shop'
import { CartPage, CheckoutPage, OrderPage } from './pages/Cart'
import { SearchPage } from './pages/Search'
import { AdminPage } from './pages/Admin'
import { AboutPage, ContactPage, FaqPage, ReturnsPage, ShippingPage } from './pages/Static'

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

  let view = <Builder />
  if (first === 'cases') view = <CasesPage />
  else if (first === 'patches') view = <PatchesPage />
  else if (first === 'p' && second) view = <ProductPage id={second} />
  else if (first === 'search') view = <SearchPage />
  else if (first === 'cart') view = <CartPage />
  else if (first === 'checkout') view = <CheckoutPage />
  else if (first === 'order' && second) view = <OrderPage id={second} />
  else if (first === 'admin') view = <AdminPage />
  else if (first === 'pages') {
    view = second === 'about' ? <AboutPage />
      : second === 'shipping' ? <ShippingPage />
      : second === 'returns' ? <ReturnsPage />
      : second === 'faq' ? <FaqPage />
      : <ContactPage />
  }

  return (
    <>
      <ArtDefs />
      <Nav />
      {view}
      <Footer />
    </>
  )
}
