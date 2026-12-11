import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useCart } from '../CartContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [dd, setDd] = useState(false)
  const { session, isAdmin, signOut } = useAuth()
  const { items } = useCart()
  const nav = useNavigate()
  const close = () => { setOpen(false); setDd(false) }
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" onClick={close} className="logo"><img src="/logo.svg" alt="OnDrive" /></Link>
        <button className="burger" aria-label="menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'links open' : 'links'}>
          <div className="dropdown" onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
            <span className="link" onClick={() => setDd(!dd)}>Categories ▾</span>
            {dd && <div className="dd-menu">
              <Link onClick={close} to="/shop/tennis">Tennis Bats</Link>
              <Link onClick={close} to="/shop/leather">Season / Leather Bats</Link>
              <Link onClick={close} to="/shop/english-willow">English Willow</Link>
            </div>}
          </div>
          <NavLink onClick={close} className="link" to="/bulk">Bulk Orders</NavLink>
          <NavLink onClick={close} className="link" to="/about">About</NavLink>
          <NavLink onClick={close} className="link" to="/cart">Cart ({items.reduce((s, i) => s + i.qty, 0)})</NavLink>
          {isAdmin && <NavLink onClick={close} className="link" to="/admin">Admin</NavLink>}
          {session ? (<>
            <NavLink onClick={close} className="link" to="/orders">My Orders</NavLink>
            <button className="btn small" onClick={async () => { await signOut(); close(); nav('/') }}>Sign out</button>
          </>) : <Link onClick={close} className="btn small" to="/auth">Sign in / Sign up</Link>}
        </nav>
      </div>
    </header>
  )
}
