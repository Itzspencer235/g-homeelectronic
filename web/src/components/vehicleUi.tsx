import { Link } from 'react-router-dom'
import { Car as CarIcon, Fuel, Gauge, Cog, Users } from 'lucide-react'
import { imgUrl, rwf } from '../lib/format'
import { useT } from '../lib/i18n'
import { CAR_STATUS_LABEL, CAR_STATUS_STYLE, km } from '../lib/vehicles'
import type { Car, CarRental } from '../lib/supabase'

export function VehicleImage({ src, alt, width = 700, className = '' }: { src?: string; alt: string; width?: number; className?: string }) {
  return src
    ? <img src={imgUrl(src, width)} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />
    : <div className={`grid h-full w-full place-items-center bg-brand-50 text-brand-500 ${className}`}><CarIcon className="h-14 w-14" /></div>
}

export function StatusBadge({ status }: { status: Car['status'] }) {
  const tr = useT()
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${CAR_STATUS_STYLE[status]}`}>{tr(CAR_STATUS_LABEL[status])}</span>
}

const Spec = ({ icon: Icon, children }: { icon: typeof Fuel; children: React.ReactNode }) => (
  <span className="flex items-center gap-1.5"><Icon className="h-4 w-4 text-brand-600" /> {children}</span>
)

export function CarCard({ c }: { c: Car }) {
  const tr = useT()
  return (
    <Link to={`/cars/${c.slug}`} className={`card group block overflow-hidden transition hover:-translate-y-1 hover:shadow-xl ${c.status === 'sold' ? 'opacity-75' : ''}`}>
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <VehicleImage src={c.images[0]} alt={c.title} className="transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3"><StatusBadge status={c.status} /></div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-bold text-navy-900">{c.title}</h3>
        <p className="mt-1 text-xl font-extrabold text-brand-700">{rwf(c.price)}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
          {c.year && <Spec icon={Gauge}>{c.year}</Spec>}
          {c.mileage_km != null && <Spec icon={Gauge}>{km(c.mileage_km)}</Spec>}
          {c.fuel && <Spec icon={Fuel}>{tr(c.fuel)}</Spec>}
          {c.transmission && <Spec icon={Cog}>{tr(c.transmission)}</Spec>}
        </div>
      </div>
    </Link>
  )
}

export function RentalCard({ r }: { r: CarRental }) {
  const tr = useT()
  return (
    <Link to={`/rentals/${r.slug}`} className="card group block overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <VehicleImage src={r.images[0]} alt={r.title} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-bold text-navy-900">{r.title}</h3>
        <p className="mt-1 text-xl font-extrabold text-brand-700">{rwf(r.price_per_day)} <span className="text-sm font-semibold text-slate-500">/ {tr('day')}</span></p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
          {r.seats && <Spec icon={Users}>{r.seats} {tr('seats')}</Spec>}
          {r.transmission && <Spec icon={Cog}>{tr(r.transmission)}</Spec>}
          {r.fuel && <Spec icon={Fuel}>{tr(r.fuel)}</Spec>}
        </div>
        <span className="btn-primary mt-4 w-full !py-2.5 !text-sm">{tr('Book this car')}</span>
      </div>
    </Link>
  )
}
