import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Slider from '../components/Slider'
import ProductCard from '../components/ProductCard'

const groups = [
  { slug: 'tennis', name: 'Tennis Bats', sub: 'Hard · Soft · Triple Blade' },
  { slug: 'leather', name: 'Season / Leather Bats', sub: 'Kashmiri Willow Master Grade · A Grade' },
  { slug: 'english-willow', name: 'English Willow', sub: 'Grade A · B · C · D' },
]
const trust = [
  ['🏏', 'Hand-picked willow', 'Every bat is graded and inspected before it ships.'],
  ['🔒', 'Secure ordering', 'Encrypted accounts, server-verified orders and prices.'],
  ['🚚', 'Tracked delivery', 'Automatic status updates from payment to doorstep.'],
  ['🤝', 'Real support', 'Talk to people who play the game, before and after you buy.'],
  ['↩️', 'Fair returns', 'Manufacturing defects are replaced, no arguments.'],
  ['🏪', 'Trusted by shops', 'Wholesale supply for retailers and academies.'],
]
export default function Home() {
  const [slides, setSlides] = useState([])
  const [featured, setFeatured] = useState([])
  useEffect(() => {
    supabase.from('hero_slides').select('*').eq('active', true).order('position').limit(5).then(({ data }) => setSlides(data || []))
    supabase.from('products').select('*, categories(name)').eq('active', true).eq('featured', true).limit(8).then(({ data }) => setFeatured(data || []))
  }, [])
  return (<>
    <section className="hero"><div className="container hero-grid">
      <div>
        <span className="eyebrow">Crafted for the game</span>
        <h1>Drive every ball <span className="accent">with OnDrive.</span></h1>
        <p>From street-ready tennis bats to match-grade English willow. Power, balance and pick-up you can feel from the first shot.</p>
        <div className="cta"><Link className="btn" to="/shop">Shop bats</Link><Link className="btn ghost" to="/bulk">Buy in bulk</Link></div>
        <div className="stats"><div><b>3</b><span>Bat families</span></div><div><b>9</b><span>Grades</span></div><div><b>100%</b><span>Inspected</span></div></div>
      </div>
      <Slider slides={slides} />
    </div></section>

    <section className="container section"><h2>Shop by category</h2>
      <div className="grid3">{groups.map((g) => (
        <Link key={g.slug} to={`/shop/${g.slug}`} className="catcard"><h3>{g.name}</h3><p className="muted">{g.sub}</p><span className="accent">Explore →</span></Link>))}
      </div></section>

    {featured.length > 0 && <section className="container section"><h2>Featured bats</h2>
      <div className="grid4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>}

    <section className="band"><div className="container bulk-band">
      <div><h2>Own a shop or academy?</h2><p>Buy OnDrive bats in bulk at wholesale pricing. Tell us what you need and get a quote within one business day.</p></div>
      <Link className="btn" to="/bulk">Request bulk quote</Link></div></section>

    <section className="container section"><h2>Why trust us</h2>
      <div className="grid3">{trust.map(([i, t, d]) => <div className="trust" key={t}><span>{i}</span><h4>{t}</h4><p className="muted">{d}</p></div>)}</div></section>
  </>)
}
