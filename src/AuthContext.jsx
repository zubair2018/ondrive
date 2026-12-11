import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, callFn } from './supabaseClient'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) return setProfile(null)
    supabase.from('profiles').select('*').eq('id', session.user.id).single().then(({ data }) => setProfile(data))
  }, [session])
  const signIn = async (email, password) => {
    const res = await callFn('auth-login', { email, password })
    const { error } = await supabase.auth.setSession(res.session)
    if (error) throw error
  }
  const signUp = (payload) => callFn('auth-signup', payload)
  const signOut = () => supabase.auth.signOut()
  return <Ctx.Provider value={{ session, profile, ready, signIn, signUp, signOut, isAdmin: profile?.role === 'admin' }}>{children}</Ctx.Provider>
}
