import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
export const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
export const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
export class HttpError extends Error { constructor(public status: number, m: string) { super(m) } }
export const clientIp = (req: Request) => (req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim()
export const str = (v: unknown, min: number, max: number, name: string) => {
  if (typeof v !== 'string') throw new HttpError(400, `${name} is required`)
  const s = v.trim()
  if (s.length < min || s.length > max) throw new HttpError(400, `${name} must be ${min}-${max} characters`)
  return s
}
export const emailOk = (v: unknown) => {
  const s = str(v, 5, 254, 'Email').toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new HttpError(400, 'Invalid email')
  return s
}
export const phoneOk = (v: unknown) => {
  const s = str(v, 10, 15, 'Phone').replace(/[\s-]/g, '').replace(/^\+91/, '')
  if (!/^[6-9]\d{9}$/.test(s)) throw new HttpError(400, 'Enter a valid 10-digit Indian mobile number')
  return s
}
export async function authUser(req: Request) {
  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
  const { data, error } = await admin().auth.getUser(token)
  if (error || !data.user) throw new HttpError(401, 'Please sign in')
  return data.user
}
export async function rateLimit(key: string, max: number, windowMin: number, onlyFailures = false) {
  const since = new Date(Date.now() - windowMin * 60000).toISOString()
  let q = admin().from('login_attempts').select('id', { count: 'exact', head: true }).eq('key', key).gte('created_at', since)
  if (onlyFailures) q = q.eq('success', false)
  const { count } = await q
  if ((count ?? 0) >= max) throw new HttpError(429, 'Too many attempts. Please try again later.')
}
export const record = (key: string, success: boolean) => admin().from('login_attempts').insert({ key, success })
export const handler = (fn: (req: Request) => Promise<unknown>) => async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try { return json(await fn(req)) }
  catch (e) { return e instanceof HttpError ? json({ error: e.message }, e.status) : (console.error(e), json({ error: 'Something went wrong' }, 500)) }
}
