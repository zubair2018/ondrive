import { Link } from 'react-router-dom'
import { SITE } from '../config'

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
const icons = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></>,
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z" />,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></>,
  whatsapp: <><path d="M3 21l1.6-4.7A9 9 0 1 1 8 19.4L3 21z" /><path d="M9 8.5c0 3.5 3 6.5 6.500 6.500l1-1.800-2-1-1 .8c-1-.5-1.800-1.300-2.300-2.300l.8-1-1-2z" fill="currentColor" stroke="none" /></>,
}
export const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="20" height="20" {...stroke}>{icons[name]}</svg>

export default function Footer() {
  const s = SITE.socials
  return (
    <footer className="footer">
      <div className="container foot-grid">
        <div className="foot-brand">
          <img src="/logo.svg" alt="OnDrive" height="48" />
          <p className="muted">{SITE.tagline}</p>
          <div className="socials">
            {s.instagram && <a href={s.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>}
            {s.facebook && <a href={s.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon name="facebook" /></a>}
            {s.youtube && <a href={s.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Icon name="youtube" /></a>}
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><Icon name="whatsapp" /></a>
          </div>
        </div>
        <div><h5>Shop</h5>
          <Link to="/shop/tennis">Tennis Bats</Link><Link to="/shop/leather">Season / Leather Bats</Link>
          <Link to="/shop/english-willow">English Willow</Link><Link to="/bulk">Bulk Orders</Link></div>
        <div><h5>Company</h5>
          <Link to="/about">About & Founder</Link><Link to="/orders">My Orders</Link><Link to="/auth">Sign in / Sign up</Link></div>
        <div><h5>Legal</h5>
          <Link to="/terms">Terms & Conditions</Link><Link to="/privacy">Privacy Policy</Link><Link to="/shipping-returns">Shipping & Returns</Link></div>
        <div><h5>Contact</h5>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a><a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a><span className="muted">{SITE.address}</span></div>
      </div>
      <div className="container foot-bottom">
        <small>© {new Date().getFullYear()} OnDrive Cricket. All rights reserved.</small>
        <small>Handcrafted in Kashmir 🏏</small>
      </div>
    </footer>
  )
}
