import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useCart } from '../CartContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [dd, setDd] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { session, isAdmin, signOut } = useAuth()
  const { items } = useCart()
  const nav = useNavigate()
  const loc = useLocation()
  useEffect(() => { setOpen(false); setDd(false) }, [loc.pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  const count = items.reduce((s, i) => s + i.qty, 0)
  return (
    <header className={scrolled ? 'navbar scrolled' : 'navbar'}>
      <div className="container nav-inner">
        <Link to="/" className="logo"><img src="/logo.svg" alt="OnDrive" /></Link>
        <button className={open ? 'burger x' : 'burger'} aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /><i /></button>
        <nav className={open ? 'links open' : 'links'}>
          <div className="dropdown" onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
            <span className="link" onClick={() => setDd(!dd)}>Categories <small>▾</small></span>
            <div className={dd ? 'dd-menu show' : 'dd-menu'}>
              <Link to="/shop/tennis">Tennis Bats <em>Hard · Soft · Triple Blade</em></Link>
              <Link to="/shop/leather">Season / Leather Bats <em>Kashmiri Willow</em></Link>
              <Link to="/shop/english-willow">English Willow <em>Grade A – D</em></Link>
            </div>
          </div>
          <NavLink className="link" to="/bulk">Bulk Orders</NavLink>
          <NavLink className="link" to="/about">About</NavLink>
          <NavLink className="link cart-link" to="/cart">Cart{count > 0 && <span className="count">{count}</span>}</NavLink>
          {isAdmin && <NavLink className="link" to="/admin">Admin</NavLink>}
          {session ? (<>
            <NavLink className="link" to="/orders">My Orders</NavLink>
            <button className="btn small" onClick={async () => { await signOut(); nav('/') }}>Sign out</button>
          </>) : <Link className="btn small" to="/auth">Sign in / Sign up</Link>}
        </nav>
      </div>
    </header>
  )
}
