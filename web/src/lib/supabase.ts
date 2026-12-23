import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { demoClient } from './demo'

// Public values (safe in the browser). Netlify variables override them; the defaults keep the site working if the variables are missing.
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://qwxqjbggvqvxgikfmmtm.supabase.co'
const KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) || 'sb_publishable_9ZdFMG98L7PfPKK1J4JURw_Hw4zRJm2'

export const IS_DEMO = import.meta.env.VITE_DEMO === '1'
export const supabase: SupabaseClient = IS_DEMO ? demoClient : createClient(SUPABASE_URL, KEY)

export type Category = { id: number; name: string; slug: string; icon: string | null; sort: number }
export type Product = {
  id: number
  name: string
  slug: string
  category_id: number | null
  brand: string | null
  description: string | null
  specs: string | null
  price: number
  old_price: number | null
  condition: 'new' | 'used' | 'refurbished'
  stock: number
  featured: boolean
  active: boolean
  images: string[]
  warranty?: string | null
  sale_ends_at?: string | null
  created_at: string
  categories?: Pick<Category, 'name' | 'slug'> | null
}
export type Review = { id: number; product_id: number; name: string; rating: number; comment: string | null; approved: boolean; created_at: string }
export type Settings = {
  whatsapp: string; phone: string; email: string; address: string; hours: string; instagram: string; facebook?: string; announcement: string | null
  enable_filters: boolean; enable_compare: boolean; default_warranty: string | null; low_stock_threshold: number
}
export type Order = {
  id: string; order_number: string; invoice_no?: string; payment_method?: string; customer_name: string; phone: string; email: string | null
  fulfilment: 'pickup' | 'delivery'; address: string | null; notes: string | null; total: number
  status: 'new' | 'confirmed' | 'ready' | 'completed' | 'cancelled'; created_at: string
  subtotal?: number | null; discount?: number; promo_code?: string | null
  order_items?: { id: number; name: string; price: number; qty: number; product_id: number | null }[]
}

export type Profile = { id: string; full_name: string | null; phone: string | null; email: string | null }
export type ProductRequest = {
  id: string; request_number: string; user_id: string | null; name: string; phone: string; email: string | null
  item: string; details: string | null; budget: number | null; condition: string | null; photos: string[]
  ai_summary: string | null; status: 'new' | 'sourcing' | 'quoted' | 'done' | 'declined'; quote_price: number | null
  admin_note: string | null; created_at: string
}

export type Car = {
  id: number; title: string; slug: string; make: string | null; model: string | null; year: number | null; price: number
  mileage_km: number | null; fuel: string | null; transmission: string | null; body: string | null; color: string | null
  description: string | null; features: string[]; images: string[]; status: 'available' | 'reserved' | 'sold'
  featured: boolean; active: boolean; created_at: string
}
export type CarRental = {
  id: number; title: string; slug: string; make: string | null; model: string | null; year: number | null; seats: number | null
  transmission: string | null; fuel: string | null; price_per_day: number; deposit: number | null; with_driver_price: number | null
  images: string[]; description: string | null; active: boolean; created_at: string
}
export type RentalBooking = {
  id: string; booking_number: string; rental_id: number; user_id: string | null; name: string; phone: string; email: string | null
  pickup_date: string; return_date: string; pickup_location: string | null; with_driver: boolean; notes: string | null
  total_estimate: number | null; status: 'new' | 'confirmed' | 'active' | 'completed' | 'cancelled'; created_at: string
  car_rentals?: Pick<CarRental, 'title' | 'slug'> | null
}
export type SellRequest = {
  id: string; request_number: string; kind: 'gadget' | 'car'; user_id: string | null; name: string; phone: string; email: string | null
  item: string; details: string | null; asking_price: number | null; condition: string | null; year: number | null; mileage_km: number | null
  photos: string[]; status: 'new' | 'reviewing' | 'offered' | 'done' | 'declined'; offer_price: number | null; admin_note: string | null; created_at: string
}

/** Random customer-facing number such as BK-48213 / SL-20417 (the database also checks the format and keeps it unique). */
export const makeNumber = (prefix: 'BK' | 'SL') => `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`

export const PRODUCT_SELECT = '*, categories(name, slug)'

export async function callStorefront<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('storefront', { body })
  if (error) {
    let msg = 'Something went wrong. Please try again or contact us on WhatsApp.'
    try {
      const ctx = (error as { context?: Response }).context
      if (ctx) msg = (await ctx.json()).error ?? msg
    } catch { /* ignore */ }
    throw new Error(msg)
  }
  return data as T
}
