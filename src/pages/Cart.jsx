import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { useAuth } from '../AuthContext'
import { callFn, imgUrl } from '../supabaseClient'

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart()
  const { session } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ full_name: '', phone: '', address: '', city: '', state: '', pincode: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  if (!items.length) return <div className="container section"><h2>Your cart is empty</h2><Link className="btn" to="/shop">Browse bats</Link></div>
  const place = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try {
      const r = await callFn('place-order', { items: items.map((i) => ({ product_id: i.id, qty: i.qty })), shipping: f })
      clear(); nav(`/order/${r.order_id}`)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="container section two">
      <div>
        <h2>Cart</h2>
        {items.map((i) => (
          <div className="line" key={i.id}>
            <img src={imgUrl(i.image)} alt="" /><div style={{ flex: 1 }}><b>{i.name}</b><div className="muted">₹{i.price}</div></div>
            <input type="number" min="1" value={i.qty} onChange={(e) => setQty(i.id, +e.target.value)} style={{ width: 70 }} />
            <button className="link-btn" onClick={() => remove(i.id)}>Remove</button>
          </div>))}
        <h3>Total: ₹{total}</h3>
        <p className="muted">Final prices and stock are verified on the server when you place the order.</p>
      </div>
      <form onSubmit={place} className="panel">
        <h3>Shipping details</h3>
        {!session && <p className="err">Please <Link to="/auth">sign in</Link> to place an order.</p>}
        <input required placeholder="Full name" value={f.full_name} onChange={set('full_name')} />
        <input required placeholder="Phone (10 digits)" value={f.phone} onChange={set('phone')} />
        <textarea required placeholder="Address" value={f.address} onChange={set('address')} />
        <input required placeholder="City" value={f.city} onChange={set('city')} />
        <input required placeholder="State" value={f.state} onChange={set('state')} />
        <input required placeholder="Pincode" value={f.pincode} onChange={set('pincode')} />
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={busy || !session}>{busy ? 'Placing...' : 'Place order & pay via QR'}</button>
      </form>
    </div>
  )
}
