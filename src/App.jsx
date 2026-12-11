import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import { CartProvider } from './CartContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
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

function Guard({ children, admin }) {
  const { session, ready, isAdmin, profile } = useAuth()
  if (!ready) return <p className="container">Loading...</p>
  if (!session) return <Navigate to="/auth" />
  if (admin) { if (!profile) return <p className="container">Loading...</p>; if (!isAdmin) return <Navigate to="/" /> }
  return children
}

export default function App() {
  return (
    <AuthProvider><CartProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:group" element={<Shop />} />
          <Route path="/shop/:group/:cat" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/bulk" element={<Bulk />} />
          <Route path="/about" element={<About />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/orders" element={<Guard><MyOrders /></Guard>} />
          <Route path="/order/:id" element={<Guard><Order /></Guard>} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
        </Routes>
      </main>
      <Footer />
    </CartProvider></AuthProvider>
  )
}
