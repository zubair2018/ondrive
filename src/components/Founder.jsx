import { useState } from 'react'
import { FOUNDER } from '../config'
import { Reveal } from './Motion'

export default function Founder() {
  const [bad, setBad] = useState(false)
  const initials = FOUNDER.name.split(' ').map((w) => w[0]).join('')
  return (
    <section className="container section founder">
      <Reveal className="founder-photo">
        {bad ? <div className="initials">{initials}</div> : <img src={FOUNDER.photo} alt={FOUNDER.name} onError={() => setBad(true)} />}
        <div className="badge"><b>20+</b><span>years of bat-making in the family</span></div>
      </Reveal>
      <Reveal delay={120}>
        <span className="eyebrow">Our story</span>
        <h2>Meet the founder</h2>
        {FOUNDER.paragraphs.map((p, k) => <p key={k} className="lead-sm">{p}</p>)}
        <div className="sign"><b>{FOUNDER.name}</b><span className="muted">{FOUNDER.role}</span></div>
      </Reveal>
    </section>
  )
}
