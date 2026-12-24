import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Banknote, Car, Clock, Headphones, KeyRound, Laptop, MessageCircle, Monitor, Mouse, ShieldCheck, Smartphone, Speaker, Truck } from 'lucide-react'
import { supabase, PRODUCT_SELECT, type Product } from '../lib/supabase'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { useRatings, useTitle } from '../lib/hooks'
import { waLink } from '../lib/format'
import { ProductCard, ProductSkeleton, asset } from '../components/ui'
import { Reveal } from '../components/Motion'

const BRANDS = ['HP', 'Apple', 'Dell', 'Lenovo', 'Samsung', 'Asus', 'Acer', 'JBL', 'iPhone', 'Tecno', 'Infinix', 'Toyota', 'Hyundai', 'Suzuki']

/** Hero: slogan in extruded lettering next to the logo, like a shop sign. */
function Hero() {
  const tr = useT()
  const { settings } = useStore()
  return (
    <section className="relative overflow-hidden bg-sky-brand">
      <div className="pointer-events-none absolute -left-32 top-10 h-[30rem] w-[30rem] rounded-full border-[70px] border-brand-500/25" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-white/50 blur-3xl" />
      <div className="container-x relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:py-20">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-lg border-2 border-navy-900 bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-navy-900 shadow-[3px_3px_0_0_#0b1b3a]">
              <span className="h-2 w-2 rounded-full bg-green-500" /> {tr(settings.hours)} · Kigali
            </span>
            <h1 className="mt-6 text-[2.9rem] leading-[.98] text-navy-900 sm:text-7xl lg:text-[5.4rem]">
              {tr('Make life easier')}<br />
              <span className="extrude-orange text-brand-500">{tr('with technology')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg font-medium text-navy-800">
              {tr('Laptops, phones, JBL speakers and accessories — new and used, at fair prices. We also buy your used gadgets.')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary !px-7 !py-3.5 text-base">{tr('Shop now')} <ArrowRight className="h-5 w-5" /></Link>
              <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I am looking for: ')} target="_blank" rel="noreferrer" className="btn-whatsapp !px-7 !py-3.5 text-base">
                <MessageCircle className="h-5 w-5" /> {tr('Chat on WhatsApp')}
              </a>
            </div>
          </Reveal>
        </div>
        <Reveal from="right" delay={120} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative rotate-[2deg] rounded-[2rem] border-4 border-navy-900 bg-white p-2 shadow-[10px_10px_0_0_#0b1b3a]">
            <img src={asset('logo-full.webp')} alt="G.Home of Electronic" className="w-full rounded-[1.5rem]" />
          </div>
          <span className="absolute -left-3 -top-4 rotate-[-6deg] rounded-lg border-2 border-navy-900 bg-brand-500 px-3 py-1.5 text-xs font-extrabold uppercase text-navy-900 shadow-[3px_3px_0_0_#0b1b3a]">{tr('We buy used gadgets')}</span>
          <span className="absolute -bottom-4 -right-2 rotate-[4deg] rounded-lg border-2 border-navy-900 bg-white px-3 py-1.5 text-xs font-extrabold uppercase text-navy-900 shadow-[3px_3px_0_0_#0b1b3a]">{tr('Laptops · Phones · Speakers')}</span>
        </Reveal>
      </div>
    </section>
  )
}

function TrustStrip() {
  const tr = useT()
  const items = [
    { i: Clock, t: 'Open 24 hours', d: 'Message us any time' },
    { i: Banknote, t: 'Fair prices', d: 'For buying and selling' },
    { i: ShieldCheck, t: 'Warranty', d: 'On the products we sell' },
    { i: Truck, t: 'Delivery in Kigali', d: 'Order online or on WhatsApp' },
  ]
  return (
    <section className="border-y-4 border-navy-900 bg-brand-500">
      <div className="container-x grid grid-cols-2 gap-x-4 gap-y-5 py-5 lg:grid-cols-4">
        {items.map(({ i: I, t, d }) => (
          <div key={t} className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-navy-900 bg-white text-navy-900 shadow-[2px_2px_0_0_#0b1b3a]"><I className="h-5 w-5" /></span>
            <div className="leading-tight"><p className="font-impact text-lg text-navy-900">{tr(t)}</p><p className="text-xs font-semibold text-navy-800">{tr(d)}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}

const TILES = [
  { to: '/shop?category=laptops', icon: Laptop, label: 'Laptops', d: 'HP, Apple, Dell, Lenovo and more', tone: 'bg-white text-navy-900' },
  { to: '/shop?category=phones', icon: Smartphone, label: 'Phones', d: 'Smartphones and tablets', tone: 'bg-navy-900 text-white' },
  { to: '/shop?q=JBL', icon: Speaker, label: 'JBL Speakers', d: 'Loud, clear, built to last', tone: 'bg-brand-500 text-navy-900' },
  { to: '/shop?category=accessories', icon: Mouse, label: 'Accessories', d: 'Chargers, cases, mice, cables', tone: 'bg-white text-navy-900' },
  { to: '/shop?category=desktops', icon: Monitor, label: 'Desktops & Monitors', d: 'Computers, screens and more', tone: 'bg-navy-900 text-white' },
  { to: '/sell', icon: Banknote, label: 'Sell your gadget', d: 'Get a fair quote for your used device', tone: 'bg-brand-500 text-navy-900' },
]

function Tiles() {
  const tr = useT()
  return (
    <section className="container-x py-14 sm:py-20">
      <Reveal className="max-w-2xl">
        <p className="eyebrow">{tr('What we have')}</p>
        <h2 className="mt-2 text-4xl text-navy-900 sm:text-5xl">{tr('Everything in one place')}</h2>
      </Reveal>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {TILES.map(({ to, icon: I, label, d, tone }, n) => (
          <Reveal key={to} delay={(n % 3) * 90}>
            <Link to={to} className={`group relative flex h-full min-h-[9.5rem] flex-col justify-between overflow-hidden rounded-2xl border-4 border-navy-900 p-4 shadow-[6px_6px_0_0_#0b1b3a] transition hover:-translate-y-1 hover:shadow-[9px_9px_0_0_#0b1b3a] sm:min-h-[12rem] sm:p-6 ${tone}`}>
              <I className="absolute -bottom-4 -right-3 h-24 w-24 opacity-15 transition duration-500 group-hover:-translate-y-1 group-hover:rotate-6 sm:h-32 sm:w-32" />
              <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-current"><I className="h-6 w-6" /></span>
              <div className="relative mt-6">
                <h3 className="font-impact text-2xl font-normal uppercase tracking-wide sm:text-3xl">{tr(label)}</h3>
                <p className="mt-1 hidden text-sm font-medium opacity-80 sm:block">{tr(d)}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold transition-all group-hover:gap-2">{tr('Explore')} <ArrowRight className="h-4 w-4" /></span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function BuyBanner() {
  const tr = useT()
  const { settings } = useStore()
  return (
    <section className="container-x pb-6">
      <Reveal from="zoom">
        <div className="relative overflow-hidden rounded-3xl border-4 border-navy-900 bg-navy-900 px-6 py-12 text-white shadow-[8px_8px_0_0_#f0932b] sm:px-14 sm:py-16">
          <div className="hero-grid absolute inset-0" />
          <div className="pointer-events-none absolute -right-20 -top-24 h-[22rem] w-[22rem] rounded-full border-[56px] border-brand-500" />
          <div className="relative max-w-2xl">
            <p className="inline-block rounded-md bg-brand-500 px-3 py-1 text-xs font-extrabold uppercase tracking-[.2em] text-navy-900">{tr('Sell to us')}</p>
            <h2 className="extrude-orange mt-4 text-4xl sm:text-6xl">{tr('We buy your used gadgets')}</h2>
            <p className="mt-5 max-w-xl text-lg text-sky-brand">{tr('Laptops, phones, speakers and more. Send photos, tell us what you have, and get a fair price quote on WhatsApp.')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/sell" className="btn-primary !py-3.5 text-base">{tr('Get a quote')} <ArrowRight className="h-5 w-5" /></Link>
              <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I want to sell: ')} target="_blank" rel="noreferrer" className="btn-ghost !py-3.5 text-base"><MessageCircle className="h-5 w-5" /> {tr('Chat on WhatsApp')}</a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/** Small strip: cars are a side service next to the electronics shop. */
function CarsStrip() {
  const tr = useT()
  return (
    <section className="container-x pb-6 pt-2">
      <Reveal>
        <div className="flex flex-col gap-5 rounded-2xl border-4 border-navy-900 bg-white p-6 shadow-[6px_6px_0_0_#0b1b3a] sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-navy-900 bg-brand-500 text-navy-900 shadow-[3px_3px_0_0_#0b1b3a]"><Car className="h-7 w-7" /></span>
            <div>
              <p className="eyebrow">{tr('Also from G.Home')}</p>
              <h2 className="mt-1 text-2xl text-navy-900 sm:text-3xl">{tr('Cars for sale and car rental')}</h2>
              <p className="mt-1 text-slate-600">{tr('Need a car? We also sell cars and rent them out in Kigali.')}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/cars" className="btn-dark">{tr('Cars for sale')}</Link>
            <Link to="/rentals" className="btn-outline"><KeyRound className="h-4 w-4" /> {tr('Car rental')}</Link>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

function ProductRow({ eyebrow, title, items, ratings }: { eyebrow: string; title: string; items: Product[] | null; ratings: ReturnType<typeof useRatings> }) {
  const tr = useT()
  if (items && items.length === 0) return null
  return (
    <section className="container-x py-10">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">{eyebrow}</p><h2 className="mt-2 text-4xl text-navy-900 sm:text-5xl">{title}</h2></div>
        <Link to="/shop" className="inline-flex items-center gap-1 text-sm font-extrabold text-brand-700 transition-all hover:gap-2">{tr('View all')} <ArrowRight className="h-4 w-4" /></Link>
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {items === null ? Array.from({ length: 4 }, (_, i) => <ProductSkeleton key={i} />) : items.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 90}><ProductCard p={p} rating={ratings[p.id]} /></Reveal>
        ))}
      </div>
    </section>
  )
}

function Ticker() {
  return (
    <div className="overflow-hidden border-y-4 border-navy-900 bg-navy-900 py-3" aria-hidden="true">
      <div className="marquee flex w-max gap-10 whitespace-nowrap">
        {[...BRANDS, ...BRANDS].map((b, i) => (
          <span key={i} className="flex items-center gap-10 font-impact text-2xl uppercase tracking-wide text-white">{b}<span className="text-brand-500">★</span></span>
        ))}
      </div>
    </div>
  )
}

function HowItWorks() {
  const tr = useT()
  const steps = [
    { i: Headphones, t: 'Pick or ask', d: 'Browse the shop or message us what you need.' },
    { i: MessageCircle, t: 'Confirm on WhatsApp', d: 'We reply with photos, prices and availability, any time of day.' },
    { i: BadgeCheck, t: 'Collect or get delivery', d: 'Pick it up at KN 84 Street or have it brought to you in Kigali.' },
  ]
  return (
    <section className="container-x py-16">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center">{tr('How it works')}</p>
        <h2 className="mt-2 text-4xl text-navy-900 sm:text-5xl">{tr('Simple, fast, honest')}</h2>
      </Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {steps.map(({ i: I, t, d }, n) => (
          <Reveal key={t} delay={n * 100}>
            <div className="card relative h-full p-7">
              <span className="absolute right-5 top-3 font-impact text-6xl text-brand-500/25">{n + 1}</span>
              <span className="grid h-14 w-14 place-items-center rounded-xl border-2 border-navy-900 bg-brand-500 text-navy-900 shadow-[3px_3px_0_0_#0b1b3a]"><I className="h-7 w-7" /></span>
              <h3 className="mt-6 text-xl text-navy-900">{tr(t)}</h3>
              <p className="mt-2 text-slate-600">{tr(d)}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Cta() {
  const tr = useT()
  const { settings } = useStore()
  return (
    <section className="container-x pb-6 pt-6">
      <Reveal from="zoom">
        <div className="relative overflow-hidden rounded-3xl border-4 border-navy-900 bg-brand-500 px-6 py-14 text-center shadow-[8px_8px_0_0_#0b1b3a] sm:px-16">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border-[40px] border-white/30" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-4xl text-navy-900 sm:text-6xl">{tr("Can't find what you need?")}</h2>
            <p className="mt-4 text-lg font-medium text-navy-900">{tr("Tell us the model and your budget. We'll send photos and prices straight to your WhatsApp.")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I am looking for: ')} target="_blank" rel="noreferrer" className="btn-dark !py-3.5 text-base"><MessageCircle className="h-5 w-5" /> {tr('Message us on WhatsApp')}</a>
              <Link to="/request" className="btn-outline !py-3.5 text-base">{tr('Request a product')}</Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default function Home() {
  const tr = useT()
  useTitle('')
  const ratings = useRatings()
  const [featured, setFeatured] = useState<Product[] | null>(null)
  const [latest, setLatest] = useState<Product[] | null>(null)

  useEffect(() => {
    supabase.from('products').select(PRODUCT_SELECT).eq('featured', true).order('created_at', { ascending: false }).limit(4)
      .then(({ data }) => setFeatured((data as Product[]) ?? []))
    supabase.from('products').select(PRODUCT_SELECT).order('created_at', { ascending: false }).limit(8)
      .then(({ data }) => setLatest((data as Product[]) ?? []))
  }, [])

  return (
    <>
      <Hero />
      <TrustStrip />
      <Tiles />
      <ProductRow eyebrow={tr('Hand-picked')} title={tr('Featured products')} items={featured} ratings={ratings} />
      <Ticker />
      <ProductRow eyebrow={tr('Just in')} title={tr('New arrivals')} items={latest} ratings={ratings} />
      <BuyBanner />
      <CarsStrip />
      <HowItWorks />
      <Cta />
    </>
  )
}
