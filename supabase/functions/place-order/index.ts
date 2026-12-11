import { handler, authUser, admin, str, phoneOk, rateLimit, record, HttpError } from '../_shared/util.ts'

Deno.serve(handler(async (req) => {
  const user = await authUser(req)
  const b = await req.json()
  await rateLimit(`order:${user.id}`, 10, 60); await record(`order:${user.id}`, false)
  if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 30) throw new HttpError(400, 'Invalid cart')
  const s = b.shipping ?? {}
  const shipping = {
    full_name: str(s.full_name, 2, 80, 'Name'), phone: phoneOk(s.phone), address: str(s.address, 8, 300, 'Address'),
    city: str(s.city, 2, 60, 'City'), state: str(s.state, 2, 60, 'State'), pincode: str(s.pincode, 6, 6, 'Pincode'),
  }
  if (!/^\d{6}$/.test(shipping.pincode)) throw new HttpError(400, 'Invalid pincode')
  const db = admin()
  const ids = b.items.map((i: any) => String(i.product_id))
  const { data: prods } = await db.from('products').select('id,name,price').in('id', ids).eq('active', true)
  const lines = b.items.map((i: any) => {
    const p = prods?.find((x) => x.id === i.product_id)
    const qty = Number(i.qty)
    if (!p || !Number.isInteger(qty) || qty < 1 || qty > 50) throw new HttpError(400, 'Invalid item in cart')
    return { product_id: p.id, name: p.name, price: Number(p.price), qty }
  })
  const reserved: any[] = []
  for (const l of lines) {
    const { data: ok } = await db.rpc('reserve_stock', { p_product: l.product_id, p_qty: l.qty })
    if (!ok) {
      for (const r of reserved) await db.rpc('reserve_stock', { p_product: r.product_id, p_qty: -r.qty })
      throw new HttpError(409, `Not enough stock for ${l.name}`)
    }
    reserved.push(l)
  }
  const total = lines.reduce((t: number, l: any) => t + l.price * l.qty, 0)
  const { data: order, error } = await db.from('orders').insert({ user_id: user.id, total, shipping }).select('id').single()
  if (error) { for (const r of reserved) await db.rpc('reserve_stock', { p_product: r.product_id, p_qty: -r.qty }); throw new HttpError(500, 'Could not create order') }
  await db.from('order_items').insert(lines.map((l: any) => ({ ...l, order_id: order.id })))
  return { order_id: order.id }
}))
