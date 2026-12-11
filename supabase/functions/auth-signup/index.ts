import { handler, emailOk, str, rateLimit, record, clientIp, admin, HttpError } from '../_shared/util.ts'

// Passwords are hashed (bcrypt) by Supabase Auth. They are never stored or readable in plaintext.
Deno.serve(handler(async (req) => {
  const b = await req.json()
  const email = emailOk(b.email); const name = str(b.full_name, 2, 80, 'Full name'); const password = str(b.password, 8, 72, 'Password')
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new HttpError(400, 'Password needs letters and numbers')
  const key = `signup:ip:${clientIp(req)}`
  await rateLimit(key, 5, 60)
  await record(key, false)
  const { error } = await admin().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } })
  if (error) throw new HttpError(400, error.message.includes('already') ? 'Email already registered' : 'Could not create account')
  return { ok: true }
}))
