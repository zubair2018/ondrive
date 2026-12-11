import { Link } from 'react-router-dom'
import { imgUrl } from '../supabaseClient'
import { useCart } from '../CartContext'
export default function ProductCard({ p }) {
  const { add } = useCart()
  return (
    <div className="card">
      <Link to={`/product/${p.id}`}><img src={imgUrl(p.image_path)} alt={p.name} /></Link>
      <h4>{p.name}</h4>
      <p className="muted">{p.categories?.name}</p>
      <div className="row"><b>₹{p.price}</b>
        {p.stock > 0 ? <button className="btn small" onClick={() => add(p)}>Add to cart</button> : <span className="muted">Out of stock</span>}
      </div>
    </div>
  )
}
