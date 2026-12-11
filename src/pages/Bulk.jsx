import { useState } from 'react'
import { callFn } from '../supabaseClient'
export default function Bulk() {
  const [f, setF] = useState({ business_name: '', contact_name: '', email: '', phone: '', city: '', category_interest: 'English Willow', quantity: 20, message: '' })
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setMsg('')
    try { await callFn('bulk-inquiry', { ...f, quantity: +f.quantity }); setMsg('Thank you! Our team will send you a quote within one business day.') } catch (x) { setErr(x.message) }
  }
  return (
    <div className="container section two">
      <div>
        <h1>Bulk orders for shops & academies</h1>
        <ul className="ticks"><li>Wholesale pricing on 10+ bats</li><li>Mixed grades and categories in one order</li><li>Priority dispatch and dedicated contact</li><li>Custom stickers and branding on request</li></ul>
      </div>
      <form className="panel" onSubmit={submit}>
        <h3>Request a quote</h3>
        <input required placeholder="Business / shop name" value={f.business_name} onChange={set('business_name')} />
        <input required placeholder="Contact person" value={f.contact_name} onChange={set('contact_name')} />
        <input required type="email" placeholder="Email" value={f.email} onChange={set('email')} />
        <input required placeholder="Phone" value={f.phone} onChange={set('phone')} />
        <input required placeholder="City" value={f.city} onChange={set('city')} />
        <select value={f.category_interest} onChange={set('category_interest')}><option>Tennis Bats</option><option>Season / Leather Bats</option><option>English Willow</option><option>Mixed</option></select>
        <input required type="number" min="10" placeholder="Quantity (min 10)" value={f.quantity} onChange={set('quantity')} />
        <textarea placeholder="Details" value={f.message} onChange={set('message')} />
        {err && <p className="err">{err}</p>}{msg && <p className="ok">{msg}</p>}
        <button className="btn">Send inquiry</button>
      </form>
    </div>)
}
