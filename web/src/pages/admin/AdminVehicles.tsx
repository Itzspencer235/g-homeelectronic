import { useCallback, useEffect, useState } from 'react'
import { CalendarCheck, Car as CarIcon, Eye, EyeOff, HandCoins, ImagePlus, Loader2, MessageCircle, Pencil, Plus, Star, Trash2, X } from 'lucide-react'
import { IS_DEMO, supabase, type Car, type CarRental, type RentalBooking, type SellRequest } from '../../lib/supabase'
import { imgUrl, rwf, slugify, timeAgo, waLink } from '../../lib/format'
import { BODIES, FUELS, TRANSMISSIONS, fmtDay, km, toWaNumber } from '../../lib/vehicles'
import { uploadProductImage, Title } from './AdminPages'
import { VehicleImage } from '../../components/vehicleUi'

const SHOP = 'G.Home of Electronic'
const confirmDelete = (what: string) => IS_DEMO || confirm(`Delete “${what}”? This cannot be undone.`)
const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(/\D/g, '')))

function PhotoGrid({ images, onChange, onBusy }: { images: string[]; onChange: (v: string[]) => void; onBusy: (b: boolean) => void }) {
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')
  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true); onBusy(true); setErr('')
    const urls: string[] = []
    for (const file of Array.from(files).slice(0, 10)) {
      try { urls.push(await uploadProductImage(file)) } catch (e) { setErr((e as Error).message) }
    }
    onChange([...images, ...urls]); setUploading(false); onBusy(false)
  }
  return (
    <div>
      <span className="label">Photos</span>
      <div className="grid grid-cols-4 gap-3">
        {images.map((src, i) => (
          <div key={src} className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 p-1">
            <img src={imgUrl(src, 300)} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-navy-900 px-1.5 text-[10px] font-bold text-white">Main</span>}
            <div className="absolute inset-x-1 bottom-1 hidden gap-1 group-hover:flex">
              {i > 0 && <button type="button" onClick={() => onChange([src, ...images.filter((x) => x !== src)])} className="flex-1 rounded bg-white/95 py-1 text-[10px] font-bold shadow">Make main</button>}
              <button type="button" onClick={() => onChange(images.filter((x) => x !== src))} className="rounded bg-red-500 px-2 py-1 text-white shadow" aria-label="Remove photo"><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
        ))}
        <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-brand-500 hover:text-brand-600">
          {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="flex flex-col items-center gap-1 text-xs font-semibold"><ImagePlus className="h-6 w-6" /> Add photos</span>}
          <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        </label>
      </div>
      {err && <p className="mt-2 text-xs font-medium text-red-600">{err}</p>}
    </div>
  )
}

function Drawer({ title, onClose, onSubmit, busy, error, children }: { title: string; onClose: () => void; onSubmit: (e: React.FormEvent) => void; busy: boolean; error: string; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-navy-950/50" onClick={onClose} />
      <form onSubmit={onSubmit} className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4"><h2 className="text-lg font-bold">{title}</h2><button type="button" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button></div>
        <div className="flex-1 space-y-5 overflow-y-auto p-6">{children}{error && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}</div>
        <div className="flex gap-3 border-t border-slate-200 p-4"><button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button><button disabled={busy} className="btn-primary flex-1">{busy ? 'Saving…' : 'Save'}</button></div>
      </form>
    </div>
  )
}

const Field = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) => <div><label className="label" htmlFor={id}>{label}</label>{children}</div>
const Select = ({ id, value, onChange, options }: { id: string; value: string; onChange: (v: string) => void; options: readonly string[] }) => (
  <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}><option value="">—</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
)

async function uniqueSlug(table: 'cars' | 'car_rentals', title: string, id?: number, current?: string) {
  let slug = current || slugify(title) || 'item'
  if (!id) {
    const { data } = await supabase.from(table).select('slug').like('slug', `${slug}%`)
    if ((data as { slug: string }[] | null)?.some((r) => r.slug === slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`
  }
  return slug
}

/* ---------------- Cars for sale ---------------- */
type CarDraft = { id?: number; title: string; slug: string; make: string; model: string; year: string; price: string; mileage: string; fuel: string; transmission: string; body: string; color: string; description: string; features: string; images: string[]; status: Car['status']; featured: boolean; active: boolean }
const emptyCar = (): CarDraft => ({ title: '', slug: '', make: '', model: '', year: '', price: '', mileage: '', fuel: '', transmission: '', body: '', color: '', description: '', features: '', images: [], status: 'available', featured: false, active: true })
const carToDraft = (c: Car): CarDraft => ({ id: c.id, title: c.title, slug: c.slug, make: c.make ?? '', model: c.model ?? '', year: c.year ? String(c.year) : '', price: String(c.price), mileage: c.mileage_km != null ? String(c.mileage_km) : '', fuel: c.fuel ?? '', transmission: c.transmission ?? '', body: c.body ?? '', color: c.color ?? '', description: c.description ?? '', features: c.features.join('\n'), images: c.images, status: c.status, featured: c.featured, active: c.active })

function CarEditor({ initial, onClose, onSaved }: { initial: CarDraft; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [up, setUp] = useState(false)
  const [err, setErr] = useState('')
  const set = <K extends keyof CarDraft>(k: K, v: CarDraft[K]) => setD((x) => ({ ...x, [k]: v }))
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('')
    const title = d.title.trim() || [d.make, d.model, d.year].filter(Boolean).join(' ')
    const row = {
      title, slug: await uniqueSlug('cars', title, d.id, d.slug), make: d.make.trim() || null, model: d.model.trim() || null, year: num(d.year), price: num(d.price) ?? 0, mileage_km: num(d.mileage),
      fuel: d.fuel || null, transmission: d.transmission || null, body: d.body || null, color: d.color.trim() || null, description: d.description.trim() || null,
      features: d.features.split('\n').map((x) => x.trim()).filter(Boolean), images: d.images, status: d.status, featured: d.featured, active: d.active,
    }
    const { error } = d.id ? await supabase.from('cars').update(row).eq('id', d.id) : await supabase.from('cars').insert(row)
    setBusy(false)
    if (error) return setErr(error.message)
    onSaved()
  }
  return (
    <Drawer title={d.id ? 'Edit car' : 'New car for sale'} onClose={onClose} onSubmit={save} busy={busy || up} error={err}>
      <PhotoGrid images={d.images} onChange={(v) => set('images', v)} onBusy={setUp} />
      <Field id="c-title" label="Title (leave empty to use make + model + year)"><input id="c-title" className="input" value={d.title} onChange={(e) => set('title', e.target.value)} placeholder="Toyota RAV4 2015" /></Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="c-make" label="Make"><input id="c-make" className="input" value={d.make} onChange={(e) => set('make', e.target.value)} /></Field>
        <Field id="c-model" label="Model"><input id="c-model" className="input" value={d.model} onChange={(e) => set('model', e.target.value)} /></Field>
        <Field id="c-year" label="Year"><input id="c-year" inputMode="numeric" className="input" value={d.year} onChange={(e) => set('year', e.target.value.replace(/\D/g, '').slice(0, 4))} /></Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="c-price" label="Price (RWF) *"><input id="c-price" required inputMode="numeric" className="input" value={d.price} onChange={(e) => set('price', e.target.value.replace(/\D/g, ''))} /></Field>
        <Field id="c-km" label="Mileage (km)"><input id="c-km" inputMode="numeric" className="input" value={d.mileage} onChange={(e) => set('mileage', e.target.value.replace(/\D/g, ''))} /></Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-4">
        <Field id="c-fuel" label="Fuel"><Select id="c-fuel" value={d.fuel} onChange={(v) => set('fuel', v)} options={FUELS} /></Field>
        <Field id="c-tr" label="Transmission"><Select id="c-tr" value={d.transmission} onChange={(v) => set('transmission', v)} options={TRANSMISSIONS} /></Field>
        <Field id="c-body" label="Body"><Select id="c-body" value={d.body} onChange={(v) => set('body', v)} options={BODIES} /></Field>
        <Field id="c-color" label="Colour"><input id="c-color" className="input" value={d.color} onChange={(e) => set('color', e.target.value)} /></Field>
      </div>
      <div>
        <span className="label">Status</span>
        <div className="flex gap-2">{(['available', 'reserved', 'sold'] as const).map((s) => <button type="button" key={s} onClick={() => set('status', s)} className={`rounded-full border px-4 py-2 text-sm font-semibold capitalize ${d.status === s ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300'}`}>{s}</button>)}</div>
      </div>
      <Field id="c-desc" label="Description"><textarea id="c-desc" className="input min-h-24" value={d.description} onChange={(e) => set('description', e.target.value)} /></Field>
      <Field id="c-feat" label="Features — one per line"><textarea id="c-feat" className="input min-h-24" value={d.features} onChange={(e) => set('features', e.target.value)} placeholder={'Air conditioning\nReverse camera'} /></Field>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={d.featured} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-brand-600" /> Featured</label>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={d.active} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-brand-600" /> Visible on website</label>
      </div>
    </Drawer>
  )
}

export function AdminCars() {
  const [list, setList] = useState<Car[] | null>(null)
  const [editing, setEditing] = useState<CarDraft | null>(null)
  const load = useCallback(() => { supabase.from('cars').select('*').order('created_at', { ascending: false }).then(({ data }) => setList((data as Car[]) ?? [])) }, [])
  useEffect(load, [load])
  const quick = async (c: Car, patch: Partial<Car>) => { setList((l) => l?.map((x) => (x.id === c.id ? { ...x, ...patch } : x)) ?? null); await supabase.from('cars').update(patch).eq('id', c.id) }
  const remove = async (c: Car) => { if (!confirmDelete(c.title)) return; await supabase.from('cars').delete().eq('id', c.id); load() }
  return (
    <>
      <Title title="Cars for sale" text={`${list?.length ?? '…'} cars in your listings`} action={<button onClick={() => setEditing(emptyCar())} className="btn-primary"><Plus className="h-4 w-4" /> Add car</button>} />
      {list === null ? <Loader2 className="h-8 w-8 animate-spin text-brand-600" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-4 py-3">Car</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Visibility</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200"><VehicleImage src={c.images[0]} alt={c.title} width={200} /></div>
                    <div className="min-w-0"><p className="truncate font-semibold">{c.title}</p><p className="text-xs text-slate-500">{[c.year, c.mileage_km != null ? km(c.mileage_km) : null, c.fuel, c.transmission].filter(Boolean).join(' · ')}{c.images.length === 0 && <span className="ml-1 font-semibold text-amber-600">· no photo</span>}</p></div></div></td>
                  <td className="px-4 py-3 font-semibold">{rwf(c.price)}</td>
                  <td className="px-4 py-3"><select value={c.status} onChange={(e) => quick(c, { status: e.target.value as Car['status'] })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm capitalize" aria-label="Status">{['available', 'reserved', 'sold'].map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td className="px-4 py-3"><div className="flex gap-1.5">
                    <button onClick={() => quick(c, { active: !c.active })} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${c.active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{c.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}{c.active ? 'Visible' : 'Hidden'}</button>
                    <button onClick={() => quick(c, { featured: !c.featured })} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${c.featured ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-400'}`}><Star className={`h-3 w-3 ${c.featured ? 'fill-amber-500' : ''}`} />Featured</button></div></td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-1">
                    <button onClick={() => setEditing(carToDraft(c))} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(c)} className="grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="flex flex-col items-center gap-2 py-12 text-slate-500"><CarIcon className="h-8 w-8" /> No cars yet. Add your first one.</p>}
        </div>
      )}
      {editing && <CarEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />}
    </>
  )
}

/* ---------------- Rental fleet ---------------- */
type RentDraft = { id?: number; title: string; slug: string; make: string; model: string; year: string; seats: string; transmission: string; fuel: string; price: string; deposit: string; driver: string; description: string; images: string[]; active: boolean }
const emptyRent = (): RentDraft => ({ title: '', slug: '', make: '', model: '', year: '', seats: '5', transmission: '', fuel: '', price: '', deposit: '', driver: '', description: '', images: [], active: true })
const rentToDraft = (r: CarRental): RentDraft => ({ id: r.id, title: r.title, slug: r.slug, make: r.make ?? '', model: r.model ?? '', year: r.year ? String(r.year) : '', seats: r.seats ? String(r.seats) : '', transmission: r.transmission ?? '', fuel: r.fuel ?? '', price: String(r.price_per_day), deposit: r.deposit != null ? String(r.deposit) : '', driver: r.with_driver_price != null ? String(r.with_driver_price) : '', description: r.description ?? '', images: r.images, active: r.active })

function RentalEditor({ initial, onClose, onSaved }: { initial: RentDraft; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [up, setUp] = useState(false)
  const [err, setErr] = useState('')
  const set = <K extends keyof RentDraft>(k: K, v: RentDraft[K]) => setD((x) => ({ ...x, [k]: v }))
  const digits = (k: keyof RentDraft) => (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value.replace(/\D/g, '') as never)
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('')
    const title = d.title.trim() || [d.make, d.model].filter(Boolean).join(' ')
    const row = { title, slug: await uniqueSlug('car_rentals', title, d.id, d.slug), make: d.make.trim() || null, model: d.model.trim() || null, year: num(d.year), seats: num(d.seats), transmission: d.transmission || null, fuel: d.fuel || null,
      price_per_day: num(d.price) ?? 0, deposit: num(d.deposit), with_driver_price: num(d.driver), description: d.description.trim() || null, images: d.images, active: d.active }
    const { error } = d.id ? await supabase.from('car_rentals').update(row).eq('id', d.id) : await supabase.from('car_rentals').insert(row)
    setBusy(false)
    if (error) return setErr(error.message)
    onSaved()
  }
  return (
    <Drawer title={d.id ? 'Edit rental car' : 'New rental car'} onClose={onClose} onSubmit={save} busy={busy || up} error={err}>
      <PhotoGrid images={d.images} onChange={(v) => set('images', v)} onBusy={setUp} />
      <Field id="r-title" label="Title *"><input id="r-title" required className="input" value={d.title} onChange={(e) => set('title', e.target.value)} placeholder="Toyota RAV4 (SUV)" /></Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="r-make" label="Make"><input id="r-make" className="input" value={d.make} onChange={(e) => set('make', e.target.value)} /></Field>
        <Field id="r-model" label="Model"><input id="r-model" className="input" value={d.model} onChange={(e) => set('model', e.target.value)} /></Field>
        <Field id="r-year" label="Year"><input id="r-year" inputMode="numeric" className="input" value={d.year} onChange={digits('year')} maxLength={4} /></Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="r-seats" label="Seats"><input id="r-seats" inputMode="numeric" className="input" value={d.seats} onChange={digits('seats')} /></Field>
        <Field id="r-tr" label="Transmission"><Select id="r-tr" value={d.transmission} onChange={(v) => set('transmission', v)} options={TRANSMISSIONS} /></Field>
        <Field id="r-fuel" label="Fuel"><Select id="r-fuel" value={d.fuel} onChange={(v) => set('fuel', v)} options={FUELS} /></Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="r-price" label="Price per day (RWF) *"><input id="r-price" required inputMode="numeric" className="input" value={d.price} onChange={digits('price')} /></Field>
        <Field id="r-dep" label="Deposit (RWF)"><input id="r-dep" inputMode="numeric" className="input" value={d.deposit} onChange={digits('deposit')} /></Field>
        <Field id="r-drv" label="Driver, extra per day"><input id="r-drv" inputMode="numeric" className="input" value={d.driver} onChange={digits('driver')} placeholder="Empty = no driver option" /></Field>
      </div>
      <Field id="r-desc" label="Description"><textarea id="r-desc" className="input min-h-24" value={d.description} onChange={(e) => set('description', e.target.value)} /></Field>
      <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={d.active} onChange={(e) => set('active', e.target.checked)} className="h-4 w-4 accent-brand-600" /> Visible on website</label>
    </Drawer>
  )
}

export function AdminRentals() {
  const [list, setList] = useState<CarRental[] | null>(null)
  const [editing, setEditing] = useState<RentDraft | null>(null)
  const load = useCallback(() => { supabase.from('car_rentals').select('*').order('created_at', { ascending: false }).then(({ data }) => setList((data as CarRental[]) ?? [])) }, [])
  useEffect(load, [load])
  const toggle = async (r: CarRental) => { setList((l) => l?.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)) ?? null); await supabase.from('car_rentals').update({ active: !r.active }).eq('id', r.id) }
  const remove = async (r: CarRental) => { if (!confirmDelete(r.title)) return; await supabase.from('car_rentals').delete().eq('id', r.id); load() }
  return (
    <>
      <Title title="Rental fleet" text="Cars customers can book by date." action={<button onClick={() => setEditing(emptyRent())} className="btn-primary"><Plus className="h-4 w-4" /> Add rental car</button>} />
      {list === null ? <Loader2 className="h-8 w-8 animate-spin text-brand-600" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-4 py-3">Car</th><th className="px-4 py-3">Per day</th><th className="px-4 py-3">Visibility</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200"><VehicleImage src={r.images[0]} alt={r.title} width={200} /></div>
                    <div><p className="font-semibold">{r.title}</p><p className="text-xs text-slate-500">{[r.seats && `${r.seats} seats`, r.transmission, r.fuel].filter(Boolean).join(' · ')}</p></div></div></td>
                  <td className="px-4 py-3 font-semibold">{rwf(r.price_per_day)}{r.with_driver_price != null && <span className="block text-xs font-normal text-slate-500">+ {rwf(r.with_driver_price)} driver</span>}</td>
                  <td className="px-4 py-3"><button onClick={() => toggle(r)} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${r.active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{r.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}{r.active ? 'Visible' : 'Hidden'}</button></td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-1">
                    <button onClick={() => setEditing(rentToDraft(r))} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(r)} className="grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="flex flex-col items-center gap-2 py-12 text-slate-500"><CarIcon className="h-8 w-8" /> No rental cars yet.</p>}
        </div>
      )}
      {editing && <RentalEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />}
    </>
  )
}

/* ---------------- Rental bookings ---------------- */
const BOOKING_STATUS = ['new', 'confirmed', 'active', 'completed', 'cancelled'] as const
const BOOKING_STYLE: Record<RentalBooking['status'], string> = { new: 'bg-blue-50 text-blue-700', confirmed: 'bg-green-50 text-green-700', active: 'bg-violet-50 text-violet-700', completed: 'bg-slate-100 text-slate-600', cancelled: 'bg-red-50 text-red-600' }

export function AdminBookings() {
  const [list, setList] = useState<RentalBooking[] | null>(null)
  const [filter, setFilter] = useState<'' | RentalBooking['status']>('')
  const [msg, setMsg] = useState('')
  const load = useCallback(() => { supabase.from('rental_bookings').select('*, car_rentals(title, slug)').order('created_at', { ascending: false }).then(({ data }) => setList((data as RentalBooking[]) ?? [])) }, [])
  useEffect(load, [load])
  const setStatus = async (b: RentalBooking, status: RentalBooking['status']) => {
    setMsg('')
    const { error } = await supabase.from('rental_bookings').update({ status }).eq('id', b.id)
    if (error) return setMsg(error.message.includes('already booked') ? `Not saved: ${error.message}` : `Could not update: ${error.message}`)
    setList((l) => l?.map((x) => (x.id === b.id ? { ...x, status } : x)) ?? null)
  }
  const remove = async (b: RentalBooking) => { if (!confirmDelete(b.booking_number)) return; await supabase.from('rental_bookings').delete().eq('id', b.id); load() }
  const shown = (list ?? []).filter((b) => !filter || b.status === filter)
  return (
    <>
      <Title title="Rental bookings" text="Confirm a booking to block those dates for other customers." />
      <div className="mb-4 flex flex-wrap gap-2">
        {(['', ...BOOKING_STATUS] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${filter === s ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{s || 'All'} {list && <span className="opacity-60">({(s ? list.filter((b) => b.status === s) : list).length})</span>}</button>
        ))}
      </div>
      {msg && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">{msg}</p>}
      {list === null ? <Loader2 className="h-8 w-8 animate-spin text-brand-600" /> : shown.length === 0 ? <div className="card p-12 text-center text-slate-500">No bookings here yet.</div> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {shown.map((b) => {
            const wa = `Hello ${b.name}, this is ${SHOP} about your booking ${b.booking_number} (${b.car_rentals?.title ?? 'car rental'}, ${fmtDay(b.pickup_date)} → ${fmtDay(b.return_date)}).`
            return (
              <div key={b.id} className={`card p-5 ${b.status === 'new' ? 'ring-2 ring-blue-100' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs font-semibold text-slate-400">{b.booking_number} · {timeAgo(b.created_at)}</p><h3 className="mt-1 text-lg font-bold text-navy-900">{b.car_rentals?.title ?? 'Rental car'}</h3>
                    <p className="text-sm text-slate-600"><b>{b.name}</b> · {b.phone}{b.email ? ` · ${b.email}` : ''}</p></div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${BOOKING_STYLE[b.status]}`}>{b.status}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5"><CalendarCheck className="h-4 w-4 text-brand-600" /> <b className="text-navy-900">{fmtDay(b.pickup_date)} → {fmtDay(b.return_date)}</b></span>
                  {b.total_estimate != null && <span>Estimate: <b className="text-navy-900">{rwf(b.total_estimate)}</b></span>}
                  {b.with_driver && <span className="font-semibold text-brand-700">With driver</span>}
                  {b.pickup_location && <span>Pickup: <b className="text-navy-900">{b.pickup_location}</b></span>}
                </div>
                {b.notes && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{b.notes}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <select value={b.status} onChange={(e) => setStatus(b, e.target.value as RentalBooking['status'])} className="rounded-lg border border-slate-300 px-3 py-2 text-sm capitalize" aria-label="Status">{BOOKING_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
                  <a href={waLink(toWaNumber(b.phone), wa)} target="_blank" rel="noreferrer" className="btn-whatsapp !rounded-lg !px-4 !py-2 text-xs"><MessageCircle className="h-4 w-4" /> WhatsApp customer</a>
                  <button onClick={() => remove(b)} className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ---------------- Sell-to-us requests ---------------- */
const SELL_STATUS = ['new', 'reviewing', 'offered', 'done', 'declined'] as const
const SELL_STYLE: Record<SellRequest['status'], string> = { new: 'bg-blue-50 text-blue-700', reviewing: 'bg-amber-50 text-amber-700', offered: 'bg-violet-50 text-violet-700', done: 'bg-green-50 text-green-700', declined: 'bg-slate-100 text-slate-500' }

function SellCard({ r, onChange, onDelete }: { r: SellRequest; onChange: (p: Partial<SellRequest>) => void; onDelete: () => void }) {
  const [urls, setUrls] = useState<string[]>([])
  const [big, setBig] = useState<string | null>(null)
  const [offer, setOffer] = useState(r.offer_price ? String(r.offer_price) : '')
  const [note, setNote] = useState(r.admin_note ?? '')
  useEffect(() => {
    Promise.all(r.photos.map((p) => supabase.storage.from('sell-photos').createSignedUrl(p, 3600).then(({ data }) => data?.signedUrl ?? ''))).then((u) => setUrls(u.filter(Boolean)))
  }, [r.photos])
  const wa = r.offer_price ? `Hello ${r.name}, this is ${SHOP} about your request ${r.request_number} (${r.item}). We can offer you ${rwf(r.offer_price)}. Does that work for you?` : `Hello ${r.name}, this is ${SHOP} about your request ${r.request_number} (${r.item}).`
  return (
    <div className={`card p-5 ${r.status === 'new' ? 'ring-2 ring-blue-100' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-semibold text-slate-400">{r.request_number} · {r.kind === 'car' ? 'Car' : 'Gadget'} · {timeAgo(r.created_at)}</p><h3 className="mt-1 text-lg font-bold text-navy-900">{r.item}</h3>
          <p className="text-sm text-slate-600"><b>{r.name}</b> · {r.phone}{r.email ? ` · ${r.email}` : ''}</p></div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${SELL_STYLE[r.status]}`}>{r.status}</span>
      </div>
      {urls.length > 0 && <div className="mt-4 flex gap-2 overflow-x-auto">{urls.map((u) => <button key={u} onClick={() => setBig(u)} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200"><img src={u} alt="Customer photo" className="h-full w-full object-cover" /></button>)}</div>}
      {r.details && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{r.details}</p>}
      <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
        <span>Asking: <b className="text-navy-900">{r.asking_price ? rwf(r.asking_price) : '—'}</b></span>
        {r.condition && <span>Condition: <b className="capitalize text-navy-900">{r.condition}</b></span>}
        {r.year && <span>Year: <b className="text-navy-900">{r.year}</b></span>}
        {r.mileage_km != null && <span>Mileage: <b className="text-navy-900">{km(r.mileage_km)}</b></span>}
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-4">
        <div><label className="mb-1 block text-xs font-semibold text-slate-500" htmlFor={`o-${r.id}`}>Your offer (RWF)</label>
          <input id={`o-${r.id}`} inputMode="numeric" value={offer} onChange={(e) => setOffer(e.target.value.replace(/\D/g, ''))}
            onBlur={() => { const v = offer ? Number(offer) : null; if (v !== r.offer_price) onChange({ offer_price: v, ...(v && (r.status === 'new' || r.status === 'reviewing') ? { status: 'offered' } : {}) }) }} className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm" /></div>
        <select value={r.status} onChange={(e) => onChange({ status: e.target.value as SellRequest['status'] })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm capitalize" aria-label="Status">{SELL_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        <a href={waLink(toWaNumber(r.phone), wa)} target="_blank" rel="noreferrer" className="btn-whatsapp !rounded-lg !px-4 !py-2 text-xs"><MessageCircle className="h-4 w-4" /> WhatsApp customer</a>
        <button onClick={onDelete} className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
      </div>
      <input value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (r.admin_note ?? '') && onChange({ admin_note: note.trim() || null })} placeholder="Private note (only you can see it)" maxLength={500} className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      {big && <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setBig(null)}><img src={big} alt="Customer photo" className="max-h-[90vh] max-w-full rounded-xl" /><button className="absolute right-5 top-5 text-white" aria-label="Close"><X className="h-7 w-7" /></button></div>}
    </div>
  )
}

export function AdminSell() {
  const [list, setList] = useState<SellRequest[] | null>(null)
  const [filter, setFilter] = useState<'' | SellRequest['status']>('')
  const [kind, setKind] = useState<'' | SellRequest['kind']>('')
  const [msg, setMsg] = useState('')
  const load = useCallback(() => { supabase.from('sell_requests').select('*').order('created_at', { ascending: false }).then(({ data }) => setList((data as SellRequest[]) ?? [])) }, [])
  useEffect(load, [load])
  const patch = async (r: SellRequest, p: Partial<SellRequest>) => {
    setMsg(''); setList((l) => l?.map((x) => (x.id === r.id ? { ...x, ...p } : x)) ?? null)
    const { error } = await supabase.from('sell_requests').update(p).eq('id', r.id)
    if (error) { setMsg(`Could not update: ${error.message}`); load() }
  }
  const remove = async (r: SellRequest) => { if (!confirmDelete(r.request_number)) return; await supabase.from('sell_requests').delete().eq('id', r.id); load() }
  const shown = (list ?? []).filter((r) => (!filter || r.status === filter) && (!kind || r.kind === kind))
  return (
    <>
      <Title title="Sell-to-us requests" text="Customers offering you a used gadget or car, with photos and an asking price." />
      <div className="mb-4 flex flex-wrap gap-2">
        {(['', ...SELL_STATUS] as const).map((s) => <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${filter === s ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{s || 'All'} {list && <span className="opacity-60">({(s ? list.filter((r) => r.status === s) : list).length})</span>}</button>)}
        <span className="mx-1 hidden w-px bg-slate-300 sm:block" />
        {(['', 'gadget', 'car'] as const).map((k) => <button key={k} onClick={() => setKind(k)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${kind === k ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{k || 'Any type'}</button>)}
      </div>
      {msg && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{msg}</p>}
      {list === null ? <Loader2 className="h-8 w-8 animate-spin text-brand-600" /> : shown.length === 0 ? <div className="card flex flex-col items-center gap-2 p-12 text-center text-slate-500"><HandCoins className="h-8 w-8" /> No requests here yet.</div> : (
        <div className="grid gap-4 xl:grid-cols-2">{shown.map((r) => <SellCard key={r.id} r={r} onChange={(p) => patch(r, p)} onDelete={() => remove(r)} />)}</div>
      )}
    </>
  )
}
