import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import ProductCard from '../components/ProductCard'

export default function Shop() {
  const { group, cat } = useParams()
  const [cats, setCats] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { supabase.from('categories').select('*').order('sort').then(({ data }) => setCats(data || [])) }, [])
  useEffect(() => {
    setLoading(true)
    let q = supabase.from('products').select('*, categories!inner(name, slug, group_slug)').eq('active', true)
    if (group) q = q.eq('categories.group_slug', group)
    if (cat) q = q.eq('categories.slug', cat)
    q.order('created_at', { ascending: false }).then(({ data }) => { setProducts(data || []); setLoading(false) })
  }, [group, cat])
  const subs = cats.filter((c) => !group || c.group_slug === group)
  return (
    <div className="container section">
      <h2>{group ? subs[0]?.group_name : 'All bats'}</h2>
      <div className="chips">
        <Link className={!group ? 'chip on' : 'chip'} to="/shop">All</Link>
        {subs.map((c) => <Link key={c.id} className={cat === c.slug ? 'chip on' : 'chip'} to={`/shop/${c.group_slug}/${c.slug}`}>{c.name}</Link>)}
      </div>
      {loading ? <p>Loading...</p> : products.length === 0 ? <p className="muted">No bats here yet.</p> :
        <div className="grid4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  )
}
