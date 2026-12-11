import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
export default function MyOrders() {
  const [rows, setRows] = useState([])
  useEffect(() => { supabase.from('orders').select('*').order('created_at', { ascending: false }).then(({ data }) => setRows(data || [])) }, [])
  return (
    <div className="container section"><h2>My orders</h2>
      {rows.length === 0 && <p className="muted">No orders yet.</p>}
      {rows.map((o) => <Link key={o.id} to={`/order/${o.id}`} className="line"><b>#{o.id.slice(0, 8)}</b><span style={{ flex: 1 }}>{new Date(o.created_at).toLocaleString()}</span><span className="pill">{o.status.replace('_', ' ')}</span><b>₹{o.total}</b></Link>)}
    </div>)
}
