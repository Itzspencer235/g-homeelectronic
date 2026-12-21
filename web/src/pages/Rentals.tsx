import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CalendarDays, CarFront, CheckCircle2, ChevronRight, Cog, Fuel, Maximize2, MessageCircle, Users } from 'lucide-react'
import { supabase, makeNumber, type CarRental } from '../lib/supabase'
import { useStore } from '../lib/store'
import { useT } from '../lib/i18n'
import { useTitle } from '../lib/hooks'
import { imgUrl, rwf, waLink } from '../lib/format'
import { fmtDay, insertWithNumber, rangesOverlap, rentalDays, todayStr } from '../lib/vehicles'
import { Empty, PageHeader } from '../components/ui'
import { RentalCard, VehicleImage } from '../components/vehicleUi'
import Lightbox from '../components/Lightbox'
import { Reveal } from '../components/Motion'

export function RentalsPage() {
  const tr = useT()
  useTitle('Car rental')
  const { settings } = useStore()
  const [list, setList] = useState<CarRental[] | null>(null)
  useEffect(() => {
    supabase.from('car_rentals').select('*').eq('active', true).order('price_per_day', { ascending: true }).then(({ data }) => setList((data as CarRental[]) ?? []))
  }, [])
  return (
    <>
      <PageHeader art="none" eyebrow={tr('Car rental')} title={tr('Rent a car in Kigali')} text={tr('Pick a car, choose your dates and send a booking request. We confirm on WhatsApp — with or without a driver.')} />
      <div className="container-x py-10">
        {list === null ? <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" /> : list.length === 0 ? (
          <Empty icon={CarFront} title={tr('No rental cars listed yet')} text={tr('Contact us on WhatsApp and we will tell you which cars are free.')}
            action={<a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I want to rent a car.')} target="_blank" rel="noreferrer" className="btn-whatsapp"><MessageCircle className="h-4 w-4" /> {tr('Ask on WhatsApp')}</a>} />
        ) : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((r, i) => <Reveal key={r.id} delay={(i % 3) * 80}><RentalCard r={r} /></Reveal>)}</div>}
      </div>
    </>
  )
}

type Booked = { pickup_date: string; return_date: string }

export function RentalPage() {
  const tr = useT()
  const { slug } = useParams()
  const { settings, session, profile } = useStore()
  const [r, setR] = useState<CarRental | null | undefined>(undefined)
  const [booked, setBooked] = useState<Booked[]>([])
  const [img, setImg] = useState(0)
  const [full, setFull] = useState(false)
  const [f, setF] = useState({ pickup: '', ret: '', location: '', driver: false, name: '', phone: '', email: '', notes: '', website: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<{ number: string; days: number; total: number } | null>(null)
  useTitle(r?.title ?? 'Car rental')

  useEffect(() => {
    setR(undefined); setImg(0); setDone(null)
    supabase.from('car_rentals').select('*').eq('slug', slug!).maybeSingle().then(({ data }) => {
      const car = (data as CarRental) ?? null
      setR(car)
      if (car) supabase.rpc('rental_availability', { p_rental_id: car.id }).then(({ data: d }) => setBooked((d as Booked[]) ?? []))
    })
  }, [slug])
  useEffect(() => {
    if (profile) setF((x) => ({ ...x, name: x.name || profile.full_name || '', phone: x.phone || profile.phone || '', email: x.email || profile.email || session?.user.email || '' }))
  }, [profile, session])

  const days = rentalDays(f.pickup, f.ret)
  const perDay = r ? r.price_per_day + (f.driver ? r.with_driver_price ?? 0 : 0) : 0
  const total = days * perDay
  const clash = useMemo(() => !!f.pickup && !!f.ret && booked.some((b) => rangesOverlap(f.pickup, f.ret, b.pickup_date, b.return_date)), [f.pickup, f.ret, booked])
  const badRange = !!f.pickup && !!f.ret && days === 0

  if (r === undefined) return <div className="container-x py-24"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" /></div>
  if (r === null) return <div className="container-x py-24"><Empty icon={CarFront} title={tr('Car not found')} text={tr('This car may have been removed.')} action={<Link to="/rentals" className="btn-dark">{tr('Back to rentals')}</Link>} /></div>

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (f.website) return
    if (!days) return setErr(tr('Please choose your pickup and return dates.'))
    if (clash) return setErr(tr('This car is already booked on some of these dates. Please choose other dates.'))
    setBusy(true); setErr('')
    try {
      const number = await insertWithNumber(
        (row) => supabase.from('rental_bookings').insert(row),
        () => makeNumber('BK'), 'booking_number',
        { rental_id: r.id, user_id: session?.user.id ?? null, name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() || null, pickup_date: f.pickup, return_date: f.ret,
          pickup_location: f.location.trim() || null, with_driver: f.driver && r.with_driver_price != null, notes: f.notes.trim() || null, total_estimate: total },
      )
      setDone({ number, days, total })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e2) { setErr((e2 as Error).message) } finally { setBusy(false) }
  }

  if (done) {
    const text = `Hello G.Home of Electronic, I sent booking ${done.number} on your website: ${r.title}, ${fmtDay(f.pickup)} → ${fmtDay(f.ret)} (${done.days} days, about ${rwf(done.total)})${f.driver ? ', with driver' : ''}. Please confirm.`
    return (
      <div className="container-x py-16">
        <Reveal from="zoom">
          <div className="card mx-auto max-w-xl overflow-hidden text-center">
            <div className="bg-navy-950 px-8 py-10 text-white">
              <CheckCircle2 className="mx-auto h-16 w-16 text-green-400" />
              <h1 className="mt-4 text-3xl font-bold">{tr('Booking request sent!')}</h1>
              <p className="mt-2 text-slate-300">{tr('We will confirm your dates by phone or WhatsApp.')}</p>
              <p className="mt-4 inline-block rounded-xl bg-white/10 px-5 py-2 text-2xl font-bold tracking-wider">{done.number}</p>
              <p className="mt-3 text-sm text-slate-300">{r.title} · {fmtDay(f.pickup)} → {fmtDay(f.ret)} · {done.days} {tr('days')} · {rwf(done.total)}</p>
            </div>
            <div className="space-y-4 p-8">
              <a href={waLink(settings.whatsapp, text)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full !py-4"><MessageCircle className="h-5 w-5" /> {tr('Confirm on WhatsApp')}</a>
              <Link to="/rentals" className="btn-outline">{tr('Back to rentals')}</Link>
              <p className="text-xs text-slate-500">{tr('Keep this booking number. The estimate is not final until we confirm.')}</p>
            </div>
          </div>
        </Reveal>
      </div>
    )
  }

  return (
    <div className="container-x py-8">
      <nav className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">{tr('Home')}</Link><ChevronRight className="h-4 w-4" />
        <Link to="/rentals" className="hover:text-brand-700">{tr('Car rental')}</Link><ChevronRight className="h-4 w-4" />
        <span className="truncate text-slate-800">{r.title}</span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="card relative aspect-[4/3] overflow-hidden">
            {r.images.length > 0 ? (
              <button type="button" onClick={() => setFull(true)} aria-label={tr('View full screen')} className="group block h-full w-full cursor-zoom-in">
                <VehicleImage src={r.images[img]} alt={r.title} width={1200} />
                <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-navy-900/80 px-3 py-1.5 text-xs font-semibold text-white"><Maximize2 className="h-3.5 w-3.5" /> {tr('Full screen')}</span>
              </button>
            ) : <VehicleImage alt={r.title} />}
          </div>
          {r.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">{r.images.map((src, i) => (
              <button key={src} onClick={() => setImg(i)} aria-label={`${tr('Photo')} ${i + 1}`} className={`aspect-[4/3] overflow-hidden rounded-xl border-2 ${i === img ? 'border-brand-500' : 'border-transparent'}`}><img src={imgUrl(src, 200)} alt="" className="h-full w-full object-cover" /></button>
            ))}</div>
          )}
          <h1 className="mt-6 text-3xl font-extrabold text-navy-900">{r.title}</h1>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-slate-600">
            {r.seats && <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-brand-600" /> {r.seats} {tr('seats')}</span>}
            {r.transmission && <span className="flex items-center gap-1.5"><Cog className="h-4 w-4 text-brand-600" /> {tr(r.transmission)}</span>}
            {r.fuel && <span className="flex items-center gap-1.5"><Fuel className="h-4 w-4 text-brand-600" /> {tr(r.fuel)}</span>}
            {r.year && <span>{r.year}</span>}
          </div>
          {r.description && <p className="mt-4 whitespace-pre-line text-slate-600">{r.description}</p>}
          <div className="card mt-6 grid gap-4 p-5 sm:grid-cols-3">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{tr('Per day')}</p><p className="mt-1 text-xl font-extrabold text-brand-700">{rwf(r.price_per_day)}</p></div>
            {r.with_driver_price != null && <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{tr('Driver, per day')}</p><p className="mt-1 text-xl font-extrabold text-navy-900">+ {rwf(r.with_driver_price)}</p></div>}
            {r.deposit != null && <div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{tr('Deposit')}</p><p className="mt-1 text-xl font-extrabold text-navy-900">{rwf(r.deposit)}</p></div>}
          </div>
        </div>

        <form onSubmit={submit} className="card h-fit space-y-4 p-6 sm:p-8 lg:sticky lg:top-36">
          <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900"><CalendarDays className="h-5 w-5 text-brand-600" /> {tr('Book this car')}</h2>
          {booked.length > 0 && (
            <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <p className="font-semibold">{tr('Already booked:')}</p>
              <ul className="mt-1 space-y-0.5">{booked.map((b) => <li key={b.pickup_date + b.return_date}>{fmtDay(b.pickup_date)} → {fmtDay(b.return_date)}</li>)}</ul>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="b-from">{tr('Pickup date *')}</label><input id="b-from" type="date" required min={todayStr()} className="input" value={f.pickup} onChange={(e) => setF({ ...f, pickup: e.target.value, ret: f.ret && f.ret < e.target.value ? e.target.value : f.ret })} /></div>
            <div><label className="label" htmlFor="b-to">{tr('Return date *')}</label><input id="b-to" type="date" required min={f.pickup || todayStr()} className="input" value={f.ret} onChange={set('ret')} /></div>
          </div>
          {clash && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{tr('This car is already booked on some of these dates. Please choose other dates.')}</p>}
          {badRange && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{tr('The return date must be after the pickup date.')}</p>}
          <div><label className="label" htmlFor="b-loc">{tr('Pickup location')}</label><input id="b-loc" className="input" placeholder={tr('e.g. Kigali Airport, or at our shop')} value={f.location} onChange={set('location')} maxLength={200} /></div>
          {r.with_driver_price != null && (
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={f.driver} onChange={(e) => setF({ ...f, driver: e.target.checked })} /> {tr('With a driver')} (+ {rwf(r.with_driver_price)} / {tr('day')})</label>
          )}
          <div className="rounded-2xl bg-slate-50 p-4 text-sm">
            {days > 0 ? (<>
              <p className="flex justify-between"><span>{days} {tr('days')} × {rwf(perDay)}</span><b className="text-lg text-brand-700">{rwf(total)}</b></p>
              <p className="mt-1 text-xs text-slate-500">{tr('Estimate only — pickup and return days both count. We confirm the final price.')}</p>
            </>) : <p className="text-slate-500">{tr('Choose your dates to see the estimated price.')}</p>}
          </div>
          <div><label className="label" htmlFor="b-name">{tr('Full name *')}</label><input id="b-name" required minLength={2} className="input" value={f.name} onChange={set('name')} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="b-phone">{tr('Phone / WhatsApp *')}</label><input id="b-phone" type="tel" required minLength={6} className="input" placeholder="078 000 0000" value={f.phone} onChange={set('phone')} /></div>
            <div><label className="label" htmlFor="b-email">{tr('Email')}</label><input id="b-email" type="email" className="input" value={f.email} onChange={set('email')} /></div>
          </div>
          <div><label className="label" htmlFor="b-notes">{tr('Notes (optional)')}</label><textarea id="b-notes" className="input min-h-20" value={f.notes} onChange={set('notes')} maxLength={1000} /></div>
          <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} className="hidden" aria-hidden />
          {err && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{err}</p>}
          <button disabled={busy || clash || badRange} className="btn-primary w-full !py-4 text-base">{busy ? tr('Sending…') : tr('Send booking request')}</button>
          <p className="text-center text-xs text-slate-500">{tr('No payment now. We confirm availability first.')}</p>
        </form>
      </div>
      {full && <Lightbox images={r.images} start={img} alt={r.title} onClose={(i) => { setImg(i); setFull(false) }} />}
    </div>
  )
}
