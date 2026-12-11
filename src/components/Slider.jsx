import { useEffect, useRef, useState } from 'react'
import { imgUrl } from '../supabaseClient'

export default function Slider({ slides }) {
  const [i, setI] = useState(0)
  const startX = useRef(null)
  const n = slides.length
  useEffect(() => {
    if (n < 2) return
    const t = setInterval(() => setI((x) => (x + 1) % n), 3500)
    return () => clearInterval(t)
  }, [n, i])
  if (!n) return <div className="slider empty">Add up to 5 bat images from the admin dashboard</div>
  const go = (d) => setI((x) => (x + d + n) % n)
  return (
    <div className="slider"
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - startX.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1) }}>
      <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s) => (
          <div className="slide" key={s.id}><img src={imgUrl(s.image_path)} alt={s.title || 'OnDrive bat'} />
            {s.title && <span className="cap">{s.title}</span>}</div>
        ))}
      </div>
      <button className="arrow l" onClick={() => go(-1)} aria-label="prev">‹</button>
      <button className="arrow r" onClick={() => go(1)} aria-label="next">›</button>
      <div className="dots">{slides.map((s, k) => <i key={s.id} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</div>
    </div>
  )
}
