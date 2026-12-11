import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { handler, emailOk, str, rateLimit, record, clientIp, admin, HttpError } from '../_shared/util.ts'

// Rate-limited login: 5 failed attempts per email / 20 per IP in 15 minutes.
Deno.serve(handler(async (req) => {
  const b = await req.json()
  const email = emailOk(b.email); const password = str(b.password, 1, 128, 'Password')
  const ip = clientIp(req)
  await rateLimit(`login:email:${email}`, 5, 15, true)
  await rateLimit(`login:ip:${ip}`, 20, 15, true)
  const anon = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!)
  const { data, error } = await anon.auth.signInWithPassword({ email, password })
  if (error || !data.session) {
    await record(`login:email:${email}`, false); await record(`login:ip:${ip}`, false)
    throw new HttpError(401, 'Invalid email or password')
  }
  await admin().from('login_attempts').delete().eq('key', `login:email:${email}`)
  return { session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } }
}))
