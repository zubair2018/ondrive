import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import { CartProvider } from './CartContext'
import { SITE } from './config'
import Navbar from './components/Navbar'
import Footer, { Icon } from './components/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Order from './pages/Order'
import MyOrders from './pages/MyOrders'
import Bulk from './pages/Bulk'
import About from './pages/About'
import Auth from './pages/Auth'
import Admin from './pages/Admin'
import Legal from './pages/Legal'

function Guard({ children, admin }) {
  const { session, ready, isAdmin, profile } = useAuth()
  if (!ready) return <p className="container section">Loading...</p>
  if (!session) return <Navigate to="/auth" />
  if (admin) { if (!profile) return <p className="container section">Loading...</p>; if (!isAdmin) return <Navigate to="/" /> }
  return children
}

function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => { if (!hash) window.scrollTo({ top: 0 }) }, [pathname, hash])
  return null
}

export default function App() {
  const loc = useLocation()
  return (
    <AuthProvider><CartProvider>
      <ScrollTop />
      <Navbar />
      <main key={loc.pathname} className="page">
        <Routes location={loc}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:group" element={<Shop />} />
          <Route path="/shop/:group/:cat" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/bulk" element={<Bulk />} />
          <Route path="/about" element={<About />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/terms" element={<Legal doc="terms" />} />
          <Route path="/privacy" element={<Legal doc="privacy" />} />
          <Route path="/shipping-returns" element={<Legal doc="shipping-returns" />} />
          <Route path="/orders" element={<Guard><MyOrders /></Guard>} />
          <Route path="/order/:id" element={<Guard><Order /></Guard>} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        </Routes>
      </main>
      <Footer />
      <a className="wa-float" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><Icon name="whatsapp" /></a>
    </CartProvider></AuthProvider>
  )
}
