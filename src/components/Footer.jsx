import { Link } from 'react-router-dom'
export default function Footer() {
  return (
    <footer className="footer"><div className="container foot">
      <img src="/logo.svg" alt="OnDrive" height="44" />
      <div><Link to="/shop">Shop</Link> · <Link to="/bulk">Bulk Orders</Link> · <Link to="/about">About</Link></div>
      <small>© {new Date().getFullYear()} OnDrive Cricket. All rights reserved.</small>
    </div></footer>
  )
}
