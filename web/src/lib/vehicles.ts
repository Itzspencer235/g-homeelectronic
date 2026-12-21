import type { Car } from './supabase'

export const FUELS = ['Petrol', 'Diesel', 'Hybrid', 'Electric'] as const
export const TRANSMISSIONS = ['Automatic', 'Manual'] as const
export const BODIES = ['Sedan', 'SUV', 'Hatchback', 'Pickup', 'Van', 'Coupe', 'Minibus'] as const

export const CAR_STATUS_STYLE: Record<Car['status'], string> = {
  available: 'bg-green-100 text-green-800', reserved: 'bg-amber-100 text-amber-800', sold: 'bg-slate-200 text-slate-600',
}
export const CAR_STATUS_LABEL: Record<Car['status'], string> = { available: 'Available', reserved: 'Reserved', sold: 'Sold' }

export const km = (n: number) => `${Math.round(n).toLocaleString('en-US')} km`

/** Phone number as digits for wa.me links: 078… → 25078… */
export const toWaNumber = (phone: string) => phone.replace(/\D/g, '').replace(/^0/, '250')

/** Today as yyyy-mm-dd in the visitor's own time zone (what <input type="date"> uses). */
export const todayStr = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }

const MS_DAY = 86400000
const asUtc = (s: string) => Date.parse(`${s}T00:00:00Z`)
/** Days charged for a rental: pickup day and return day both count (the same rule the database uses to block double bookings). */
export const rentalDays = (from: string, to: string) => (from && to && asUtc(to) >= asUtc(from) ? Math.round((asUtc(to) - asUtc(from)) / MS_DAY) + 1 : 0)
export const rangesOverlap = (aFrom: string, aTo: string, bFrom: string, bTo: string) => aFrom <= bTo && aTo >= bFrom

export const fmtDay = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Insert a row that carries a customer-facing number; try again with a new number if it clashes (very rare). */
export async function insertWithNumber<T extends Record<string, unknown>>(
  insert: (row: T) => PromiseLike<{ error: { code?: string; message: string } | null }>,
  make: () => string, field: string, row: Omit<T, never>,
): Promise<string> {
  for (let i = 0; i < 4; i++) {
    const number = make()
    const { error } = await insert({ ...row, [field]: number } as T)
    if (!error) return number
    if (error.code !== '23505') throw new Error(error.message)
  }
  throw new Error('Could not save right now. Please try again or contact us on WhatsApp.')
}
