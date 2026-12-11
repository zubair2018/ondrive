import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export const imgUrl = (path) => path ? (path.startsWith('http') ? path : supabase.storage.from('bat-images').getPublicUrl(path).data.publicUrl) : '/logo.svg'
export async function callFn(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (error) {
    let msg = error.message
    try { const j = await error.context.json(); msg = j.error || msg } catch {}
    throw new Error(msg)
  }
  return data
}
