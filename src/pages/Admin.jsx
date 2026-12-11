import { useEffect, useState } from 'react'
import { supabase, imgUrl } from '../supabaseClient'

const tabs = ['Orders', 'Products', 'Hero slides', 'Bulk inquiries', 'Settings']
export default function Admin() {
  const [tab, setTab] = useState('Orders')
  return (
    <div className="container section"><h2>Admin panel</h2>
      <div className="chips">{tabs.map((t) => <button key={t} className={tab === t ? 'chip on' : 'chip'} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Orders' && <Orders />}{tab === 'Products' && <Products />}{tab === 'Hero slides' && <Slides />}
      {tab === 'Bulk inquiries' && <BulkList />}{tab === 'Settings' && <Settings />}
    </div>)
}

async function upload(file, folder) {
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
  const { error } = await supabase.storage.from('bat-images').upload(path, file)
  if (error) throw error
  return path
}

function Orders() {
  const [rows, setRows] = useState([]); const [filter, setFilter] = useState('payment_submitted')
  const load = () => supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  const setStatus = async (id, status) => {
    const note = status === 'rejected' ? prompt('Reason for rejection?') || '' : null
    const { error } = await supabase.rpc('admin_set_order_status', { p_order: id, p_status: status, p_note: note })
    if (error) alert(error.message); else load()
  }
  const proof = async (path) => { const { data } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 300); window.open(data.signedUrl) }
  const shown = rows.filter((r) => filter === 'all' || r.status === filter)
  return (<>
    <select value={filter} onChange={(e) => setFilter(e.target.value)}>
      {['all', 'pending_payment', 'payment_submitted', 'confirmed', 'shipped', 'delivered', 'rejected', 'expired'].map((s) => <option key={s}>{s}</option>)}
    </select>
    {shown.map((o) => (
      <div className="panel" key={o.id} style={{ marginTop: 12 }}>
        <div className="row"><b>#{o.id.slice(0, 8)}</b><span className="pill">{o.status}</span><b>₹{o.total}</b></div>
        <p className="muted">{o.shipping.full_name} · {o.shipping.phone} · {o.shipping.address}, {o.shipping.city}, {o.shipping.state} {o.shipping.pincode}</p>
        <p>{o.order_items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</p>
        {o.utr && <p>UTR: <b>{o.utr}</b> {o.proof_path && <button className="link-btn" onClick={() => proof(o.proof_path)}>View screenshot</button>}</p>}
        <div className="row">
          {o.status === 'payment_submitted' && <><button className="btn small" onClick={() => setStatus(o.id, 'confirmed')}>Verify & confirm</button><button className="btn small ghost" onClick={() => setStatus(o.id, 'rejected')}>Reject</button></>}
          {o.status === 'confirmed' && <button className="btn small" onClick={() => setStatus(o.id, 'shipped')}>Mark shipped</button>}
          {o.status === 'shipped' && <button className="btn small" onClick={() => setStatus(o.id, 'delivered')}>Mark delivered</button>}
        </div>
      </div>))}
  </>)
}

function Products() {
  const empty = { name: '', description: '', price: '', stock: 0, category_id: '', featured: false, active: true, image_path: '' }
  const [rows, setRows] = useState([]); const [cats, setCats] = useState([]); const [f, setF] = useState(empty); const [file, setFile] = useState(null)
  const load = () => supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }).then(({ data }) => setRows(data || []))
  useEffect(() => { load(); supabase.from('categories').select('*').order('sort').then(({ data }) => setCats(data || [])) }, [])
  const save = async (e) => {
    e.preventDefault()
    try {
      const body = { name: f.name, description: f.description, price: +f.price, stock: +f.stock, category_id: f.category_id, featured: f.featured, active: f.active, image_path: f.image_path }
      if (file) body.image_path = await upload(file, 'products')
      const q = f.id ? supabase.from('products').update(body).eq('id', f.id) : supabase.from('products').insert(body)
      const { error } = await q; if (error) throw error
      setF(empty); setFile(null); load()
    } catch (x) { alert(x.message) }
  }
  const del = async (id) => { if (confirm('Delete product?')) { const { error } = await supabase.from('products').delete().eq('id', id); if (error) alert(error.message); load() } }
  return (<>
    <form className="panel" onSubmit={save}>
      <h3>{f.id ? 'Edit' : 'Add'} product</h3>
      <input required placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <textarea placeholder="Description" value={f.description || ''} onChange={(e) => setF({ ...f, description: e.target.value })} />
      <div className="row"><input required type="number" min="1" placeholder="Price ₹" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
        <input required type="number" min="0" placeholder="Stock" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} /></div>
      <select required value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })}><option value="">Category...</option>
        {cats.map((c) => <option key={c.id} value={c.id}>{c.group_name} → {c.name}</option>)}</select>
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
      <label><input type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} /> Featured on homepage</label>
      <label><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Active</label>
      <div className="row"><button className="btn">{f.id ? 'Update' : 'Add'}</button>{f.id && <button type="button" className="btn ghost" onClick={() => setF(empty)}>Cancel</button>}</div>
    </form>
    {rows.map((p) => (
      <div className="line" key={p.id}><img src={imgUrl(p.image_path)} alt="" /><div style={{ flex: 1 }}><b>{p.name}</b><div className="muted">{p.categories?.name} · ₹{p.price} · stock {p.stock}{!p.active && ' · hidden'}</div></div>
        <button className="link-btn" onClick={() => { setF(p); window.scrollTo(0, 0) }}>Edit</button><button className="link-btn" onClick={() => del(p.id)}>Delete</button></div>))}
  </>)
}

function Slides() {
  const [rows, setRows] = useState([]); const [file, setFile] = useState(null); const [title, setTitle] = useState('')
  const load = () => supabase.from('hero_slides').select('*').order('position').then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  const add = async (e) => {
    e.preventDefault()
    if (rows.length >= 5) return alert('Maximum 5 slides. Delete one first.')
    try {
      const path = await upload(file, 'hero')
      const { error } = await supabase.from('hero_slides').insert({ image_path: path, title, position: rows.length }); if (error) throw error
      setFile(null); setTitle(''); e.target.reset(); load()
    } catch (x) { alert(x.message) }
  }
  const del = async (id) => { await supabase.from('hero_slides').delete().eq('id', id); load() }
  const toggle = async (s) => { await supabase.from('hero_slides').update({ active: !s.active }).eq('id', s.id); load() }
  return (<>
    <p className="muted">Up to 5 bat images shown on the homepage slider (auto-changes and swipes on mobile). {rows.length}/5 used.</p>
    <form className="panel" onSubmit={add}><input placeholder="Caption (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input required type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /><button className="btn">Upload slide</button></form>
    <div className="grid4" style={{ marginTop: 16 }}>{rows.map((s) => (
      <div className="card" key={s.id}><img src={imgUrl(s.image_path)} alt="" /><p>{s.title}</p>
        <div className="row"><button className="link-btn" onClick={() => toggle(s)}>{s.active ? 'Hide' : 'Show'}</button><button className="link-btn" onClick={() => del(s.id)}>Delete</button></div></div>))}</div>
  </>)
}

function BulkList() {
  const [rows, setRows] = useState([])
  const load = () => supabase.from('bulk_inquiries').select('*').order('created_at', { ascending: false }).then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])
  const setS = async (id, status) => { await supabase.from('bulk_inquiries').update({ status }).eq('id', id); load() }
  return rows.map((b) => (
    <div className="panel" key={b.id} style={{ marginBottom: 12 }}>
      <div className="row"><b>{b.business_name}</b><span className="pill">{b.status}</span></div>
      <p>{b.contact_name} · {b.email} · {b.phone} · {b.city}</p>
      <p>{b.category_interest} × {b.quantity}. {b.message}</p>
      <div className="row"><button className="btn small" onClick={() => setS(b.id, 'quoted')}>Mark quoted</button><button className="btn small ghost" onClick={() => setS(b.id, 'closed')}>Close</button></div>
    </div>))
}

function Settings() {
  const [qr, setQr] = useState(''); const [file, setFile] = useState(null)
  useEffect(() => { supabase.from('settings').select('*').eq('key', 'payment_qr').single().then(({ data }) => setQr(data?.value || '')) }, [])
  const save = async (e) => {
    e.preventDefault()
    try {
      const path = await upload(file, 'qr')
      const { error } = await supabase.from('settings').upsert({ key: 'payment_qr', value: path }); if (error) throw error
      setQr(path); setFile(null)
    } catch (x) { alert(x.message) }
  }
  return (
    <form className="panel" onSubmit={save}><h3>Payment QR</h3>
      {qr && <img className="qr" src={imgUrl(qr)} alt="QR" />}
      <input required type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /><button className="btn">Upload / replace QR</button></form>)
}
