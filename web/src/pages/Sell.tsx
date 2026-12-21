import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CarFront, CheckCircle2, ImagePlus, Loader2, MessageCircle, Send, Smartphone, X } from 'lucide-react'
import { makeNumber, supabase } from '../lib/supabase'
import { useStore } from '../lib/store'
import { useT } from '../lib/i18n'
import { useTitle } from '../lib/hooks'
import { rwf, waLink } from '../lib/format'
import { sniffImage, MAX_PHOTO_BYTES } from '../lib/imageCheck'
import { insertWithNumber, FUELS, TRANSMISSIONS } from '../lib/vehicles'
import { PageHeader } from '../components/ui'
import { Reveal } from '../components/Motion'

type Photo = { path: string; preview: string; uploading: boolean; error?: string }
const MAX = 4
type Kind = 'gadget' | 'car'

export default function SellPage() {
  const tr = useT()
  useTitle('Sell to us')
  const [params, setParams] = useSearchParams()
  const kind: Kind = params.get('kind') === 'car' ? 'car' : 'gadget'
  const { profile, session, settings } = useStore()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [f, setF] = useState({ item: '', make: '', model: '', year: '', mileage: '', fuel: '', transmission: '', condition: 'used', asking: '', details: '', name: '', phone: '', email: '', website: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<{ number: string; item: string } | null>(null)
  const upd = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    if (profile) setF((x) => ({ ...x, name: x.name || profile.full_name || '', phone: x.phone || profile.phone || '', email: x.email || profile.email || session?.user.email || '' }))
  }, [profile, session])

  const addFiles = async (files: FileList | null) => {
    if (!files) return
    for (const file of Array.from(files).slice(0, MAX - photos.length)) {
      const k = await sniffImage(file)
      const path = `uploads/${crypto.randomUUID()}.${k?.ext ?? 'bin'}`
      setPhotos((p) => [...p, { path, preview: k ? URL.createObjectURL(file) : '', uploading: !!k, error: k ? undefined : tr('Only photos are allowed (JPG, PNG, WebP or HEIC)') }])
      if (!k) continue
      if (file.size > MAX_PHOTO_BYTES) { setPhotos((p) => p.map((x) => (x.path === path ? { ...x, uploading: false, error: tr('Larger than 5 MB') } : x))); continue }
      const { error } = await supabase.storage.from('sell-photos').upload(path, file, { contentType: k.mime })
      setPhotos((p) => p.map((x) => (x.path === path ? { ...x, uploading: false, error: error ? tr('Upload failed') : undefined } : x)))
    }
  }
  const ready = photos.filter((p) => !p.uploading && !p.error)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (f.website) return
    if (photos.some((p) => p.uploading)) return setErr(tr('Please wait for the photos to finish uploading.'))
    const item = kind === 'car' ? [f.make, f.model, f.year].map((x) => x.trim()).filter(Boolean).join(' ') : f.item.trim()
    if (item.length < 2) return setErr(kind === 'car' ? tr('Please enter the make and model of the car.') : tr('Please tell us what you are selling.'))
    setBusy(true); setErr('')
    try {
      const number = await insertWithNumber(
        (row) => supabase.from('sell_requests').insert(row), () => makeNumber('SL'), 'request_number',
        { kind, user_id: session?.user.id ?? null, name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() || null, item,
          details: [kind === 'car' && (f.fuel || f.transmission) ? `${[f.fuel, f.transmission].filter(Boolean).join(', ')}.` : '', f.details.trim()].filter(Boolean).join(' ') || null,
          asking_price: Number(f.asking.replace(/\D/g, '')) || null, condition: f.condition || null,
          year: kind === 'car' && Number(f.year) ? Number(f.year) : null, mileage_km: kind === 'car' && Number(f.mileage.replace(/\D/g, '')) ? Number(f.mileage.replace(/\D/g, '')) : null,
          photos: ready.map((p) => p.path) },
      )
      setDone({ number, item })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e2) { setErr((e2 as Error).message) } finally { setBusy(false) }
  }

  if (done) {
    const text = `Hello G.Home of Electronic, I sent sell request ${done.number} on your website: ${done.item}${f.asking ? ` (asking ${rwf(Number(f.asking.replace(/\D/g, '')))})` : ''}.`
    return (
      <div className="container-x py-16">
        <Reveal from="zoom">
          <div className="card mx-auto max-w-xl overflow-hidden text-center">
            <div className="bg-navy-950 px-8 py-10 text-white">
              <CheckCircle2 className="mx-auto h-16 w-16 text-green-400" />
              <h1 className="mt-4 text-3xl font-bold">{tr('Request sent!')}</h1>
              <p className="mt-2 text-slate-300">{tr('We will review your photos and send you an offer.')}</p>
              <p className="mt-4 inline-block rounded-xl bg-white/10 px-5 py-2 text-2xl font-bold tracking-wider">{done.number}</p>
            </div>
            <div className="space-y-4 p-8">
              <a href={waLink(settings.whatsapp, text)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full !py-4"><MessageCircle className="h-5 w-5" /> {tr('Also send it on WhatsApp')}</a>
              <Link to="/" className="btn-outline">{tr('Back to home')}</Link>
              <p className="text-xs text-slate-500">{tr('Keep this request number. We will contact you on the phone number you gave.')}</p>
            </div>
          </div>
        </Reveal>
      </div>
    )
  }

  const tab = (k: Kind, Icon: typeof Smartphone, label: string) => (
    <button type="button" onClick={() => setParams(k === 'car' ? { kind: 'car' } : {})} aria-pressed={kind === k}
      className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${kind === k ? 'bg-navy-900 text-white shadow' : 'text-slate-600 hover:bg-white'}`}><Icon className="h-4 w-4" /> {label}</button>
  )

  return (
    <>
      <PageHeader art="none" eyebrow={tr('We buy')} title={tr('Sell to us')} text={tr('We buy used electronic gadgets and cars at fair prices. Send photos and details — we reply with an offer.')} />
      <form onSubmit={submit} className="container-x grid gap-8 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="flex gap-1 rounded-2xl bg-slate-100 p-1">{tab('gadget', Smartphone, tr('Gadget'))}{tab('car', CarFront, tr('Car'))}</div>
          <Reveal>
            <div className="card p-6 sm:p-8">
              <h2 className="text-xl font-bold text-navy-900">{tr('1. Photos')}</h2>
              <p className="mt-1 text-sm text-slate-500">{kind === 'car' ? tr('Front, back, sides, interior and dashboard (mileage) — up to {n} photos.', { n: MAX }) : tr('Front, back and any damage — up to {n} photos.', { n: MAX })}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.map((p) => (
                  <div key={p.path} className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                    <img src={p.preview} alt="" className="h-full w-full object-cover" />
                    {p.uploading && <div className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin text-brand-600" /></div>}
                    {p.error && <div className="absolute inset-x-0 bottom-0 bg-red-600 px-2 py-1 text-center text-[11px] font-semibold text-white">{p.error}</div>}
                    <button type="button" onClick={() => setPhotos((x) => x.filter((y) => y.path !== p.path))} aria-label={tr('Remove photo')} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-navy-950/80 text-white"><X className="h-4 w-4" /></button>
                  </div>
                ))}
                {photos.length < MAX && (
                  <label className="grid aspect-square cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-slate-300 bg-white text-slate-400 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-600">
                    <span className="flex flex-col items-center gap-1.5 text-xs font-semibold"><ImagePlus className="h-7 w-7" /> {tr('Add photo')}</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
                  </label>
                )}
              </div>
            </div>
          </Reveal>
          <Reveal>
            <div className="card space-y-4 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-navy-900">{tr('2. Details')}</h2>
              {kind === 'gadget' ? (
                <div><label className="label" htmlFor="s-item">{tr('What are you selling? *')}</label><input id="s-item" className="input" placeholder={tr('e.g. iPhone 11 128GB, HP laptop, JBL Flip 5')} value={f.item} onChange={upd('item')} maxLength={160} /></div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div><label className="label" htmlFor="s-make">{tr('Make *')}</label><input id="s-make" className="input" placeholder="Toyota" value={f.make} onChange={upd('make')} maxLength={50} /></div>
                    <div><label className="label" htmlFor="s-model">{tr('Model *')}</label><input id="s-model" className="input" placeholder="Corolla" value={f.model} onChange={upd('model')} maxLength={50} /></div>
                    <div><label className="label" htmlFor="s-year">{tr('Year')}</label><input id="s-year" inputMode="numeric" className="input" placeholder="2012" value={f.year} onChange={(e) => setF({ ...f, year: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div><label className="label" htmlFor="s-km">{tr('Mileage (km)')}</label><input id="s-km" inputMode="numeric" className="input" placeholder="120,000" value={f.mileage} onChange={(e) => setF({ ...f, mileage: e.target.value.replace(/[^\d,]/g, '') })} /></div>
                    <div><label className="label" htmlFor="s-fuel">{tr('Fuel')}</label><select id="s-fuel" className="input" value={f.fuel} onChange={upd('fuel')}><option value="">—</option>{FUELS.map((x) => <option key={x} value={x}>{tr(x)}</option>)}</select></div>
                    <div><label className="label" htmlFor="s-tr">{tr('Transmission')}</label><select id="s-tr" className="input" value={f.transmission} onChange={upd('transmission')}><option value="">—</option>{TRANSMISSIONS.map((x) => <option key={x} value={x}>{tr(x)}</option>)}</select></div>
                  </div>
                </>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <span className="label">{tr('Condition')}</span>
                  <div className="flex flex-wrap gap-2">{[['new', 'New'], ['used', 'Used – good'], ['damaged', 'Needs repair']].map(([v, l]) => (
                    <button type="button" key={v} onClick={() => setF({ ...f, condition: v })} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${f.condition === v ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white hover:border-slate-400'}`}>{tr(l)}</button>))}</div>
                </div>
                <div><label className="label" htmlFor="s-ask">{tr('Your asking price (RWF)')}</label><input id="s-ask" inputMode="numeric" className="input" placeholder="500,000" value={f.asking} onChange={(e) => setF({ ...f, asking: e.target.value.replace(/[^\d,]/g, '') })} /></div>
              </div>
              <div><label className="label" htmlFor="s-details">{tr('Anything else we should know?')}</label><textarea id="s-details" className="input min-h-28" placeholder={tr('Age, battery health, repairs, accidents, accessories included…')} value={f.details} onChange={upd('details')} maxLength={1800} /></div>
            </div>
          </Reveal>
        </div>
        <Reveal from="right">
          <div className="card h-fit space-y-4 p-6 sm:p-8 lg:sticky lg:top-36">
            <h2 className="text-xl font-bold text-navy-900">{tr('3. How do we reach you?')}</h2>
            <div><label className="label" htmlFor="s-name">{tr('Full name *')}</label><input id="s-name" required minLength={2} className="input" value={f.name} onChange={upd('name')} /></div>
            <div><label className="label" htmlFor="s-phone">{tr('Phone / WhatsApp *')}</label><input id="s-phone" type="tel" required minLength={6} className="input" placeholder="078 000 0000" value={f.phone} onChange={upd('phone')} /></div>
            <div><label className="label" htmlFor="s-email">{tr('Email')}</label><input id="s-email" type="email" className="input" value={f.email} onChange={upd('email')} /></div>
            <input tabIndex={-1} autoComplete="off" value={f.website} onChange={upd('website')} className="hidden" aria-hidden />
            {err && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{err}</p>}
            <button disabled={busy} className="btn-primary w-full !py-4 text-base">{busy ? tr('Sending…') : <><Send className="h-4 w-4" /> {tr('Send for an offer')}</>}</button>
            <p className="text-center text-xs text-slate-500">{tr('No obligation — you decide after you see our offer.')}</p>
          </div>
        </Reveal>
      </form>
    </>
  )
}
