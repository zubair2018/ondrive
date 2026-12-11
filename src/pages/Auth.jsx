import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
export default function Auth() {
  const [mode, setMode] = useState('in')
  const [f, setF] = useState({ full_name: '', email: '', password: '' })
  const [err, setErr] = useState(''); const [ok, setOk] = useState('')
  const { signIn, signUp } = useAuth(); const nav = useNavigate()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setOk('')
    try {
      if (mode === 'in') { await signIn(f.email, f.password); nav('/') }
      else { await signUp(f); setOk('Account created. Check your email to confirm (if enabled), then sign in.'); setMode('in') }
    } catch (x) { setErr(x.message) }
  }
  return (
    <div className="container section narrow">
      <form className="panel" onSubmit={submit}>
        <h2>{mode === 'in' ? 'Sign in' : 'Create account'}</h2>
        {mode === 'up' && <input required placeholder="Full name" value={f.full_name} onChange={set('full_name')} />}
        <input required type="email" placeholder="Email" value={f.email} onChange={set('email')} />
        <input required type="password" placeholder="Password (min 8, letters + numbers)" value={f.password} onChange={set('password')} />
        {err && <p className="err">{err}</p>}{ok && <p className="ok">{ok}</p>}
        <button className="btn">{mode === 'in' ? 'Sign in' : 'Sign up'}</button>
        <button type="button" className="link-btn" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>{mode === 'in' ? 'New here? Sign up' : 'Have an account? Sign in'}</button>
      </form>
    </div>)
}
