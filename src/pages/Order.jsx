import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase, callFn, imgUrl } from '../supabaseClient'

const steps = ['pending_payment', 'payment_submitted', 'confirmed', 'shipped', 'delivered']
const label = { pending_payment: 'Awaiting payment', payment_submitted: 'Payment under verification', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', expired: 'Expired', cancelled: 'Cancelled', rejected: 'Payment rejected' }

export default function Order() {
  const { id } = useParams()
  const [o, setO] = useState(null)
  const [qr, setQr] = useState('')
  const [utr, setUtr] = useState('')
  const [file, setFile] = useState(null)
  const [err, setErr] = useState('')
  const [left, setLeft] = useState(0)
  const load = () => supabase.from('orders').select('*, order_items(*)').eq('id', id).single().then(({ data }) => setO(data))
  useEffect(() => {
    load()
    supabase.from('settings').select('*').eq('key', 'payment_qr').single().then(({ data }) => setQr(data?.value || ''))
    const ch = supabase.channel('order-' + id).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` }, load).subscribe()
    return () => supabase.removeChannel(ch)
  }, [id])
  useEffect(() => {
    if (!o) return
    const t = setInterval(() => setLeft(Math.max(0, Math.floor((new Date(o.expires_at) - Date.now()) / 1000))), 1000)
    return () => clearInterval(t)
  }, [o])
  if (!o) return <p className="container section">Loading...</p>
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    try {
      let path = null
      if (file) {
        if (file.size > 3 * 1024 * 1024) throw new Error('Screenshot must be under 3 MB')
        path = `${o.user_id}/${o.id}-${Date.now()}`
        const { error } = await supabase.storage.from('payment-proofs').upload(path, file)
        if (error) throw error
      }
      await callFn('submit-payment', { order_id: o.id, utr, proof_path: path })
      load()
    } catch (x) { setErr(x.message) }
  }
  const idx = steps.indexOf(o.status)
  return (
    <div className="container section two">
      <div>
        <h2>Order #{o.id.slice(0, 8)}</h2>
        <p className="pill">{label[o.status]}</p>
        <div className="steps">{steps.map((s, k) => <span key={s} className={k <= idx ? 'on' : ''}>{label[s]}</span>)}</div>
        {o.order_items.map((i) => <div className="line" key={i.id}><div style={{ flex: 1 }}>{i.name} × {i.qty}</div><b>₹{i.price * i.qty}</b></div>)}
        <h3>Total: ₹{o.total}</h3>
        <p className="muted">Ship to: {o.shipping.full_name}, {o.shipping.address}, {o.shipping.city}, {o.shipping.state} {o.shipping.pincode}</p>
      </div>
      {o.status === 'pending_payment' && <div className="panel">
        <h3>Pay ₹{o.total} via UPI QR</h3>
        {qr ? <img className="qr" src={imgUrl(qr)} alt="Payment QR" /> : <p className="err">QR not configured yet.</p>}
        <p className="muted">Complete payment within {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}. Unpaid orders expire automatically and stock is released.</p>
        <form onSubmit={submit}>
          <input required placeholder="UPI transaction ID / UTR (12 digits)" value={utr} onChange={(e) => setUtr(e.target.value)} />
          <label className="muted">Payment screenshot (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          {err && <p className="err">{err}</p>}
          <button className="btn">I have paid</button>
        </form>
      </div>}
      {o.status === 'payment_submitted' && <div className="panel"><h3>Thanks!</h3><p>We are verifying your payment (UTR {o.utr}). This page updates automatically.</p></div>}
      {o.status === 'expired' && <div className="panel"><p className="err">This order expired because payment was not submitted in time.</p></div>}
      {o.status === 'rejected' && <div className="panel"><p className="err">Payment could not be verified. {o.admin_note}</p></div>}
    </div>
  )
}
