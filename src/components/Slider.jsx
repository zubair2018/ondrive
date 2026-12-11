import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { imgUrl } from '../supabaseClient'

const DELAY = 4000

export default function Slider({ slides }) {
  const [i, setI] = useState(0)
  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)
  const start = useRef(null)
  const n = slides.length

  useEffect(() => {
    if (n < 2 || dragging) return
    const t = setTimeout(() => setI((x) => (x + 1) % n), DELAY)
    return () => clearTimeout(t)
  }, [n, i, dragging])

  if (!n) return <div className="slider empty"><p>Add up to 5 bat photos from Admin → Hero slides</p></div>
  const go = (d) => setI((x) => (x + d + n) % n)
  const onStart = (x) => { start.current = x; setDragging(true) }
  const onMove = (x) => { if (start.current !== null) setDrag(x - start.current) }
  const onEnd = () => {
    if (Math.abs(drag) > 50) go(drag < 0 ? 1 : -1)
    start.current = null; setDrag(0); setDragging(false)
  }

  return (
    <div className="slider"
      onTouchStart={(e) => onStart(e.touches[0].clientX)} onTouchMove={(e) => onMove(e.touches[0].clientX)} onTouchEnd={onEnd}
      onMouseDown={(e) => onStart(e.clientX)} onMouseMove={(e) => onMove(e.clientX)} onMouseUp={onEnd} onMouseLeave={() => dragging && onEnd()}>
      <div className={dragging ? 'track' : 'track anim'} style={{ transform: `translateX(calc(${-i * 100}% + ${drag}px))` }}>
        {slides.map((s, k) => (
          <div className={k === i ? 'slide active' : 'slide'} key={s.id}>
            <img src={imgUrl(s.image_path)} alt={s.title || 'OnDrive cricket bat'} draggable="false" />
            <div className="shade" />
            <div className="cap">
              <span className="num">0{k + 1} / 0{n}</span>
              {s.title && <h3>{s.title}</h3>}
              <Link to="/shop" className="btn small">Shop now</Link>
            </div>
          </div>
        ))}
      </div>
      {n > 1 && <div className="bars">{slides.map((s, k) => (
        <i key={s.id} className={k < i ? 'done' : k === i ? 'on' : ''} onClick={() => setI(k)}><b key={k === i ? 'a' + i : 'b'} /></i>))}</div>}
      {n > 1 && <><button className="arrow l" onClick={() => go(-1)} aria-label="Previous">‹</button>
        <button className="arrow r" onClick={() => go(1)} aria-label="Next">›</button></>}
    </div>
  )
}
