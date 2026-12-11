import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase, imgUrl } from '../supabaseClient'
import { useCart } from '../CartContext'

export default function Product() {
  const { id } = useParams()
  const [p, setP] = useState(null)
  const [qty, setQty] = useState(1)
  const { add } = useCart()
  const nav = useNavigate()
  useEffect(() => { supabase.from('products').select('*, categories(name)').eq('id', id).single().then(({ data }) => setP(data)) }, [id])
  if (!p) return <p className="container section">Loading...</p>
  return (
    <div className="container section two">
      <img className="pimg" src={imgUrl(p.image_path)} alt={p.name} />
      <div>
        <p className="muted">{p.categories?.name}</p>
        <h1>{p.name}</h1>
        <h2 className="accent">₹{p.price}</h2>
        <p>{p.description}</p>
        <p className="muted">{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</p>
        {p.stock > 0 && <div className="row">
          <input type="number" min="1" max={p.stock} value={qty} onChange={(e) => setQty(Math.min(p.stock, Math.max(1, +e.target.value || 1)))} style={{ width: 80 }} />
          <button className="btn" onClick={() => { add(p, qty); nav('/cart') }}>Add to cart</button>
        </div>}
      </div>
    </div>
  )
}
