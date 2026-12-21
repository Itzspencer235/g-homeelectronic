import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CarFront, ChevronRight, Maximize2, MessageCircle, Share2, Tag } from 'lucide-react'
import { supabase, type Car } from '../lib/supabase'
import { useStore } from '../lib/store'
import { useT } from '../lib/i18n'
import { useTitle } from '../lib/hooks'
import { imgUrl, rwf, waLink } from '../lib/format'
import { FUELS, TRANSMISSIONS, km } from '../lib/vehicles'
import { Empty, PageHeader } from '../components/ui'
import { CarCard, StatusBadge, VehicleImage } from '../components/vehicleUi'
import Lightbox from '../components/Lightbox'
import { Reveal } from '../components/Motion'

type Sort = 'new' | 'price-asc' | 'price-desc' | 'year' | 'mileage'

export function CarsPage() {
  const tr = useT()
  useTitle('Cars for sale')
  const { settings } = useStore()
  const [cars, setCars] = useState<Car[] | null>(null)
  const [f, setF] = useState({ make: '', year: '', min: '', max: '', fuel: '', transmission: '', sort: 'new' as Sort, hideSold: false })
  useEffect(() => {
    supabase.from('cars').select('*').eq('active', true).order('created_at', { ascending: false }).then(({ data }) => setCars((data as Car[]) ?? []))
  }, [])
  const makes = useMemo(() => [...new Set((cars ?? []).map((c) => c.make).filter(Boolean) as string[])].sort(), [cars])
  const shown = useMemo(() => {
    const min = Number(f.min.replace(/\D/g, '')) || 0, max = Number(f.max.replace(/\D/g, '')) || Infinity
    const out = (cars ?? []).filter((c) =>
      (!f.make || c.make === f.make) && (!f.year || (c.year ?? 0) >= Number(f.year)) && c.price >= min && c.price <= max &&
      (!f.fuel || c.fuel === f.fuel) && (!f.transmission || c.transmission === f.transmission) && (!f.hideSold || c.status !== 'sold'))
    const by: Record<Sort, (a: Car, b: Car) => number> = {
      new: (a, b) => b.created_at.localeCompare(a.created_at), 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price,
      year: (a, b) => (b.year ?? 0) - (a.year ?? 0), mileage: (a, b) => (a.mileage_km ?? Infinity) - (b.mileage_km ?? Infinity),
    }
    return out.sort(by[f.sort])
  }, [cars, f])
  const years = Array.from({ length: 16 }, (_, i) => new Date().getFullYear() - i)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  return (
    <>
      <PageHeader art="none" eyebrow={tr('Cars')} title={tr('Cars for sale')} text={tr('Quality used cars, checked before we list them. Ask us anything on WhatsApp — and we also buy cars.')} />
      <div className="container-x py-10">
        <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className="label" htmlFor="c-make">{tr('Make')}</label><select id="c-make" className="input" value={f.make} onChange={set('make')}><option value="">{tr('All makes')}</option>{makes.map((m) => <option key={m}>{m}</option>)}</select></div>
          <div><label className="label" htmlFor="c-year">{tr('Year (from)')}</label><select id="c-year" className="input" value={f.year} onChange={set('year')}><option value="">{tr('Any year')}</option>{years.map((y) => <option key={y}>{y}</option>)}</select></div>
          <div><label className="label" htmlFor="c-min">{tr('Min price (RWF)')}</label><input id="c-min" inputMode="numeric" className="input" placeholder="0" value={f.min} onChange={set('min')} /></div>
          <div><label className="label" htmlFor="c-max">{tr('Max price (RWF)')}</label><input id="c-max" inputMode="numeric" className="input" placeholder="20,000,000" value={f.max} onChange={set('max')} /></div>
          <div><label className="label" htmlFor="c-fuel">{tr('Fuel')}</label><select id="c-fuel" className="input" value={f.fuel} onChange={set('fuel')}><option value="">{tr('Any fuel')}</option>{FUELS.map((x) => <option key={x} value={x}>{tr(x)}</option>)}</select></div>
          <div><label className="label" htmlFor="c-tr">{tr('Transmission')}</label><select id="c-tr" className="input" value={f.transmission} onChange={set('transmission')}><option value="">{tr('Any')}</option>{TRANSMISSIONS.map((x) => <option key={x} value={x}>{tr(x)}</option>)}</select></div>
          <div><label className="label" htmlFor="c-sort">{tr('Sort by')}</label>
            <select id="c-sort" className="input" value={f.sort} onChange={set('sort')}>
              <option value="new">{tr('Newest listed')}</option><option value="price-asc">{tr('Price: low to high')}</option><option value="price-desc">{tr('Price: high to low')}</option>
              <option value="year">{tr('Year: newest first')}</option><option value="mileage">{tr('Lowest mileage')}</option>
            </select></div>
          <label className="flex items-end gap-2 pb-3 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={f.hideSold} onChange={(e) => setF({ ...f, hideSold: e.target.checked })} /> {tr('Hide sold cars')}</label>
        </div>

        <div className="mt-8">
          {cars === null ? <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" /> : shown.length === 0 ? (
            <Empty icon={CarFront} title={tr('No cars match')} text={tr('Try changing the filters — or tell us what you are looking for and we will find it.')}
              action={<a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I am looking for a car: ')} target="_blank" rel="noreferrer" className="btn-whatsapp"><MessageCircle className="h-4 w-4" /> {tr('Ask on WhatsApp')}</a>} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{shown.map((c, i) => <Reveal key={c.id} delay={(i % 3) * 80}><CarCard c={c} /></Reveal>)}</div>
          )}
        </div>

        <div className="card mt-12 flex flex-wrap items-center justify-between gap-4 bg-navy-900 p-6 text-white sm:p-8">
          <div><h2 className="text-xl font-bold">{tr('Want to sell your car?')}</h2><p className="mt-1 text-sky-brand">{tr('Send us photos and we will make you an offer — we buy cars too.')}</p></div>
          <Link to="/sell?kind=car" className="btn-primary">{tr('Sell your car to us')}</Link>
        </div>
      </div>
    </>
  )
}

export function CarPage() {
  const tr = useT()
  const { slug } = useParams()
  const { settings, notify } = useStore()
  const [c, setC] = useState<Car | null | undefined>(undefined)
  const [img, setImg] = useState(0)
  const [full, setFull] = useState(false)
  const [offer, setOffer] = useState('')
  useTitle(c?.title ?? 'Car')
  useEffect(() => {
    setC(undefined); setImg(0)
    supabase.from('cars').select('*').eq('slug', slug!).maybeSingle().then(({ data }) => setC((data as Car) ?? null))
  }, [slug])

  if (c === undefined) return <div className="container-x py-24"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" /></div>
  if (c === null) return <div className="container-x py-24"><Empty icon={CarFront} title={tr('Car not found')} text={tr('This car may have been sold or removed.')} action={<Link to="/cars" className="btn-dark">{tr('Back to cars')}</Link>} /></div>

  const url = `${window.location.origin}/cars/${encodeURIComponent(c.slug)}`
  const ask = `${tr("Hello G.Home of Electronic, I'm interested in this car:")}\n*${c.title}*\n${tr('Price')}: ${rwf(c.price)}\n${url}${c.images[0] ? `\n📷 ${c.images[0]}` : ''}`
  const offerNum = Number(offer.replace(/\D/g, ''))
  const offerText = `${tr('Hello G.Home of Electronic, I would like to make an offer of')} ${rwf(offerNum)} ${tr('for')}: *${c.title}* (${rwf(c.price)})\n${url}`
  const rows: [string, string | number | null][] = [
    [tr('Make'), c.make], [tr('Model'), c.model], [tr('Year'), c.year], [tr('Mileage'), c.mileage_km != null ? km(c.mileage_km) : null],
    [tr('Fuel'), c.fuel ? tr(c.fuel) : null], [tr('Transmission'), c.transmission ? tr(c.transmission) : null], [tr('Body'), c.body ? tr(c.body) : null], [tr('Colour'), c.color],
  ]
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: c.title, text: `${c.title} — ${rwf(c.price)}`, url })
      else { await navigator.clipboard.writeText(url); notify(tr('Link copied')) }
    } catch { /* cancelled */ }
  }

  return (
    <div className="container-x py-8">
      <nav className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">{tr('Home')}</Link><ChevronRight className="h-4 w-4" />
        <Link to="/cars" className="hover:text-brand-700">{tr('Cars')}</Link><ChevronRight className="h-4 w-4" />
        <span className="truncate text-slate-800">{c.title}</span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="card relative aspect-[4/3] overflow-hidden">
            {c.images.length > 0 ? (
              <button type="button" onClick={() => setFull(true)} aria-label={tr('View full screen')} className="group block h-full w-full cursor-zoom-in">
                <VehicleImage src={c.images[img]} alt={c.title} width={1200} />
                <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-navy-900/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"><Maximize2 className="h-3.5 w-3.5" /> {tr('Full screen')}</span>
              </button>
            ) : <VehicleImage alt={c.title} />}
            <div className="absolute left-4 top-4"><StatusBadge status={c.status} /></div>
          </div>
          {c.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {c.images.map((src, i) => (
                <button key={src} onClick={() => setImg(i)} aria-label={`${tr('Photo')} ${i + 1}`} className={`aspect-[4/3] overflow-hidden rounded-xl border-2 ${i === img ? 'border-brand-500' : 'border-transparent'}`}><img src={imgUrl(src, 200)} alt="" className="h-full w-full object-cover" /></button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900 sm:text-4xl">{c.title}</h1>
          <p className="mt-3 text-4xl font-extrabold text-brand-700">{rwf(c.price)}</p>
          {c.description && <p className="mt-5 whitespace-pre-line text-slate-600">{c.description}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={waLink(settings.whatsapp, ask)} target="_blank" rel="noreferrer" className="btn-whatsapp !py-4"><MessageCircle className="h-5 w-5" /> {tr('Ask on WhatsApp')}</a>
            <button onClick={share} className="btn-outline !py-4"><Share2 className="h-4 w-4" /> {tr('Share')}</button>
          </div>
          {c.status !== 'sold' && (
            <div className="card mt-6 p-5">
              <h2 className="flex items-center gap-2 font-bold text-navy-900"><Tag className="h-4 w-4 text-brand-600" /> {tr('Make an offer')}</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                <div className="relative min-w-0 flex-1"><input aria-label={tr('Your offer (RWF)')} inputMode="numeric" className="input pr-16" placeholder={tr('Your offer')} value={offer} onChange={(e) => setOffer(e.target.value.replace(/[^\d,]/g, ''))} /><span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">{tr('RWF')}</span></div>
                <a href={offerNum ? waLink(settings.whatsapp, offerText) : undefined} target="_blank" rel="noreferrer" aria-disabled={!offerNum} className={`btn-primary ${offerNum ? '' : 'pointer-events-none opacity-50'}`}>{tr('Send offer on WhatsApp')}</a>
              </div>
            </div>
          )}
          <div className="card mt-6 overflow-hidden">
            <table className="w-full text-sm"><tbody className="divide-y divide-slate-100">
              {rows.filter(([, v]) => v != null && v !== '').map(([k, v]) => <tr key={k}><th className="w-2/5 bg-slate-50 px-4 py-3 text-left font-semibold text-slate-600">{k}</th><td className="px-4 py-3 font-medium text-navy-900">{v}</td></tr>)}
            </tbody></table>
          </div>
          {c.features.length > 0 && (
            <div className="mt-6"><h2 className="font-bold text-navy-900">{tr('Features')}</h2>
              <div className="mt-3 flex flex-wrap gap-2">{c.features.map((x) => <span key={x} className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-800">{x}</span>)}</div></div>
          )}
        </div>
      </div>
      {full && <Lightbox images={c.images} start={img} alt={c.title} onClose={(i) => { setImg(i); setFull(false) }} />}
    </div>
  )
}
