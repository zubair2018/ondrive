import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import Slider from '../components/Slider'
import Founder from '../components/Founder'
import ProductCard from '../components/ProductCard'
import { Reveal, Counter } from '../components/Motion'

const groups = [
  { slug: 'tennis', name: 'Tennis Bats', sub: 'Hard · Soft · Triple Blade', n: '01' },
  { slug: 'leather', name: 'Season / Leather Bats', sub: 'Kashmiri Willow Master Grade · A Grade', n: '02' },
  { slug: 'english-willow', name: 'English Willow', sub: 'Grade A · B · C · D', n: '03' },
]
const trust = [
  ['🏏', 'Hand-picked willow', 'Every bat is graded and inspected before it ships.'],
  ['🔒', 'Secure ordering', 'Encrypted accounts, server-verified orders and prices.'],
  ['🚚', 'Tracked delivery', 'Live status from payment to doorstep.'],
  ['🤝', 'Real support', 'Talk to people who play the game, before and after you buy.'],
  ['↩️', 'Fair returns', 'Manufacturing defects are replaced, no arguments.'],
  ['🏪', 'Trusted by shops', 'Wholesale supply for retailers and academies.'],
]
const words = ['KASHMIRI WILLOW', 'ENGLISH WILLOW', 'TENNIS BATS', 'HAND GRADED', 'FAMILY CRAFT', 'BULK SUPPLY']

function HeroArt() {
  return (
    <div className="hero-art" style={{ width: 'auto' }} aria-hidden="true">
      <svg viewBox="0 0 140 460" className="bat-art" style={{ height: 'min(62vh, 540px)', width: 'auto' }}>
        <defs>
          <linearGradient id="willow" x1="0" x2="1">
            <stop offset="0" stopColor="#F3D9AB" />
            <stop offset=".55" stopColor="#EBCB98" />
            <stop offset="1" stopColor="#C99A5B" />
          </linearGradient>
          <linearGradient id="grip" x1="0" x2="1">
            <stop offset="0" stopColor="#D85F00" />
            <stop offset=".5" stopColor="#FF8A2B" />
            <stop offset="1" stopColor="#D85F00" />
          </linearGradient>
          <clipPath id="bladeClip">
            <path d="M63 148H77C79 175 90 188 104 198C116 207 118 216 118 232V426A14 14 0 0 1 104 440H36A14 14 0 0 1 22 426V232C22 216 24 207 36 198C50 188 61 175 63 148Z" />
          </clipPath>
        </defs>

        {/* handle cane + binding */}
        <rect x="63" y="100" width="14" height="60" fill="#B98A4E" />
        <g stroke="#7a5a2c" strokeWidth="1.2" opacity=".6"><path d="M63 112H77M63 122H77M63 132H77M63 142H77" /></g>

        {/* rubber grip */}
        <rect x="59" y="4" width="22" height="104" rx="9" fill="url(#grip)" />
        <g stroke="#222831" strokeWidth="1.6" opacity=".35">
          <path d="M59 16l22 8M59 28l22 8M59 40l22 8M59 52l22 8M59 64l22 8M59 76l22 8M59 88l22 8" />
        </g>
        <rect x="57" y="0" width="26" height="9" rx="4.5" fill="#222831" />

        {/* blade */}
        <path d="M63 148H77C79 175 90 188 104 198C116 207 118 216 118 232V426A14 14 0 0 1 104 440H36A14 14 0 0 1 22 426V232C22 216 24 207 36 198C50 188 61 175 63 148Z" fill="url(#willow)" stroke="#B98A4E" strokeWidth="1.5" />
        <g clipPath="url(#bladeClip)">
          {/* grain lines */}
          <g stroke="#B98A4E" strokeWidth="1" opacity=".45">
            <path d="M34 200V440M44 190V440M54 180V440M66 160V440M78 170V440M90 190V440M100 200V440" />
          </g>
          {/* spine shadow on the right edge */}
          <rect x="104" y="150" width="20" height="300" fill="#8a6330" opacity=".28" />
          <rect x="18" y="150" width="8" height="300" fill="#fff" opacity=".25" />
          {/* toe guard */}
          <rect x="18" y="418" width="104" height="26" fill="#B98A4E" opacity=".45" />
        </g>
        {/* splice V */}
        <path d="M48 176L70 232L92 176" fill="none" stroke="#9c7238" strokeWidth="2" strokeLinejoin="round" opacity=".7" />
        {/* sticker */}
        <rect x="40" y="262" width="40" height="110" rx="5" fill="#222831" />
        <rect x="40" y="262" width="5" height="110" rx="2" fill="#F97300" />
        <text transform="translate(66 366) rotate(-90)" fontFamily="'Arial Black',Impact,Arial,sans-serif" fontSize="19" fontWeight="900" textLength="92" lengthAdjust="spacingAndGlyphs" fill="#EEEEEE">ON<tspan fill="#F97300">DRIVE</tspan></text>
      </svg>
      <span className="ball" />
    </div>
  )
}

export default function Home() {
  const [slides, setSlides] = useState([])
  const [featured, setFeatured] = useState([])
  useEffect(() => {
    supabase.from('hero_slides').select('*').eq('active', true).order('position').limit(5).then(({ data }) => setSlides(data || []))
    supabase.from('products').select('*, categories(name)').eq('active', true).eq('featured', true).limit(8).then(({ data }) => setFeatured(data || []))
  }, [])
  return (<>
    <section className="hero">
      <div className="hero-bg" aria-hidden="true"><i className="orb o1" /><i className="orb o2" /><span className="ring r1" /><span className="ring r2" /></div>
      <HeroArt />
      <div className="container hero-inner">
        <span className="eyebrow rise" style={{ '--d': '.05s' }}>Handcrafted in Kashmir</span>
        <h1 className="rise" style={{ '--d': '.15s' }}>Drive every ball.<br /><span className="grad">Own the game.</span></h1>
        <p className="lead rise" style={{ '--d': '.3s' }}>From street-ready tennis bats to match-grade English willow, made by a family with 20+ years of bat-making behind it.</p>
        <div className="cta rise" style={{ '--d': '.45s' }}><Link className="btn big" to="/shop">Shop bats</Link><Link className="btn big ghost" to="/bulk">Buy in bulk</Link></div>
        <div className="stats rise" style={{ '--d': '.6s' }}>
          <div><b><Counter to={20} suffix="+" /></b><span>Years of craft</span></div>
          <div><b><Counter to={3} /></b><span>Bat families</span></div>
          <div><b><Counter to={9} /></b><span>Grades</span></div>
        </div>
      </div>
      <a href="#gallery" className="scroll-cue" aria-label="Scroll down"><i /></a>
    </section>

    <div className="marquee" aria-hidden="true"><div className="marquee-track">
      {[...words, ...words, ...words, ...words].map((w, k) => <span key={k}>{w}<em>◆</em></span>)}</div></div>

    <section className="gallery" id="gallery">
      <Reveal className="container gallery-head"><span className="eyebrow">The collection</span><h2>Fresh off the bench</h2></Reveal>
      <div className="gallery-wrap"><Slider slides={slides} /></div>
    </section>

    <section className="container section"><Reveal><span className="eyebrow">Categories</span><h2>Shop by category</h2></Reveal>
      <div className="grid3">{groups.map((g, k) => (
        <Reveal key={g.slug} delay={k * 100}><Link to={`/shop/${g.slug}`} className="catcard"><span className="cn">{g.n}</span>
          <h3>{g.name}</h3><p className="muted">{g.sub}</p><span className="go">Explore <i>→</i></span></Link></Reveal>))}
      </div></section>

    {featured.length > 0 && <section className="container section"><Reveal><span className="eyebrow">Best sellers</span><h2>Featured bats</h2></Reveal>
      <div className="grid4">{featured.map((p, k) => <Reveal key={p.id} delay={k * 70}><ProductCard p={p} /></Reveal>)}</div></section>}

    <Founder />

    <section className="band"><Reveal className="container bulk-band">
      <div><span className="eyebrow">For shops & academies</span><h2>Buy OnDrive bats in bulk</h2><p className="muted">Wholesale pricing, mixed grades in one order, priority dispatch. Get a quote within one business day.</p></div>
      <Link className="btn big" to="/bulk">Request bulk quote</Link></Reveal></section>

    <section className="container section"><Reveal><span className="eyebrow">Our promise</span><h2>Why trust us</h2></Reveal>
      <div className="grid3">{trust.map(([i, t, d], k) => <Reveal key={t} delay={k * 80}><div className="trust"><span>{i}</span><h4>{t}</h4><p className="muted">{d}</p></div></Reveal>)}</div></section>
  </>)
}