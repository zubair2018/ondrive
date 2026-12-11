import { handler, authUser, admin, str, HttpError } from '../_shared/util.ts'

Deno.serve(handler(async (req) => {
  const user = await authUser(req)
  const b = await req.json()
  const utr = str(b.utr, 12, 12, 'UTR')
  if (!/^\d{12}$/.test(utr)) throw new HttpError(400, 'UTR must be exactly 12 digits')
  const proof = b.proof_path ? str(b.proof_path, 1, 200, 'Proof') : null
  if (proof && !proof.startsWith(`${user.id}/`)) throw new HttpError(400, 'Invalid proof path')
  const db = admin()
  const { data: o } = await db.from('orders').select('id,user_id,status,expires_at').eq('id', b.order_id).single()
  if (!o || o.user_id !== user.id) throw new HttpError(404, 'Order not found')
  if (o.status !== 'pending_payment' || new Date(o.expires_at) < new Date()) throw new HttpError(409, 'Order is no longer awaiting payment')
  const { error } = await db.from('orders').update({ utr, proof_path: proof, status: 'payment_submitted', updated_at: new Date().toISOString() }).eq('id', o.id)
  if (error) throw new HttpError(409, 'This transaction ID has already been used')
  return { ok: true }
}))
