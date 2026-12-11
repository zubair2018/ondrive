import { createContext, useContext, useEffect, useState } from 'react'
const Ctx = createContext(null)
export const useCart = () => useContext(Ctx)
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'))
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items])
  const add = (p, qty = 1) => setItems((it) => {
    const f = it.find((i) => i.id === p.id)
    return f ? it.map((i) => i.id === p.id ? { ...i, qty: i.qty + qty } : i) : [...it, { id: p.id, name: p.name, price: p.price, image: p.image_path, qty }]
  })
  const setQty = (id, qty) => setItems((it) => it.map((i) => i.id === id ? { ...i, qty: Math.max(1, qty) } : i))
  const remove = (id) => setItems((it) => it.filter((i) => i.id !== id))
  const clear = () => setItems([])
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  return <Ctx.Provider value={{ items, add, setQty, remove, clear, total }}>{children}</Ctx.Provider>
}
