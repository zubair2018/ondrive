import { handler, admin, str, emailOk, phoneOk, rateLimit, record, clientIp, HttpError } from '../_shared/util.ts'

Deno.serve(handler(async (req) => {
  const b = await req.json()
  const key = `bulk:ip:${clientIp(req)}`
  await rateLimit(key, 5, 60); await record(key, false)
  const qty = Number(b.quantity)
  if (!Number.isInteger(qty) || qty < 10 || qty > 100000) throw new HttpError(400, 'Minimum bulk quantity is 10')
  const cats = ['Tennis Bats', 'Season / Leather Bats', 'English Willow', 'Mixed']
  if (!cats.includes(b.category_interest)) throw new HttpError(400, 'Invalid category')
  const { error } = await admin().from('bulk_inquiries').insert({
    business_name: str(b.business_name, 2, 120, 'Business name'), contact_name: str(b.contact_name, 2, 80, 'Contact name'),
    email: emailOk(b.email), phone: phoneOk(b.phone), city: str(b.city, 2, 60, 'City'),
    category_interest: b.category_interest, quantity: qty, message: b.message ? str(b.message, 0, 1000, 'Message') : null })
  if (error) throw new HttpError(500, 'Could not save inquiry')
  return { ok: true }
}))
