import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Banknote, Car, Clock, Headphones, KeyRound, MessageCircle, Monitor, ShieldCheck, Truck, HardDrive, Wifi, Keyboard } from 'lucide-react'
import { supabase, PRODUCT_SELECT, type Product } from '../lib/supabase'
import { useT } from '../lib/i18n'
import { useStore } from '../lib/store'
import { useRatings, useTitle } from '../lib/hooks'
import { waLink } from '../lib/format'
import { ProductCard, ProductSkeleton } from '../components/ui'
import { Reveal, useScrollY, useSectionProgress, ease } from '../components/Motion'
import { DeviceFor, LaptopArt, PhoneArt, SpeakerArt, MonitorArt, KeyboardArt, MouseArt, SsdArt, RouterArt } from '../components/Devices'

const BRANDS = ['HP', 'Apple', 'Dell', 'Lenovo', 'Samsung', 'Asus', 'Acer', 'JBL', 'iPhone', 'Tecno', 'Infinix']

/** Parallax hero: device art floats at different speeds while you scroll. */
function Hero() {
  const tr = useT()
  const { settings } = useStore()
  const y = Math.min(useScrollY(), 900)
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-oat-100 via-sky-soft to-sky-soft">
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-full w-full" viewBox="0 0 1440 640" preserveAspectRatio="none" aria-hidden="true" style={{ transform: `translateY(${y * 0.12}px)` }}>
        <path d="M0 420 C300 300 520 560 820 430 S1250 280 1440 380 L1440 640 L0 640Z" fill="#f9e4df" opacity=".75" />
        <path d="M0 500 C320 400 560 620 860 510 S1280 400 1440 470 L1440 640 L0 640Z" fill="#edbdb3" opacity=".35" />
      </svg>
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-200/60 blur-3xl" style={{ transform: `translateY(${y * -0.1}px)` }} />
      <div className="container-x relative grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-oat-300 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-navy-800 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-green-500" /> {tr(settings.hours)} · Kigali
            </span>
            <h1 className="mt-6 text-[2.5rem] text-navy-900 sm:text-6xl lg:text-[4.25rem]">
              {tr('Make life easier')}<br />
              <span className="glow-text">{tr('with technology')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600">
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
        <Reveal from="right" delay={120} className="relative mx-auto aspect-[5/4] w-full max-w-lg lg:max-w-none">
          <div className="absolute inset-[6%] rounded-[3rem] bg-gradient-to-br from-white via-brand-50 to-brand-100 shadow-[0_30px_80px_-30px_rgba(143,67,57,.45)]" style={{ transform: `translateY(${y * -0.04}px)` }} />
          <div className="float-slow absolute left-[8%] top-[10%] w-[66%]" style={{ transform: `translateY(${y * -0.07}px)` }}>
            <LaptopArt className="w-full drop-shadow-[0_30px_40px_rgba(11,27,58,.35)]" />
          </div>
          <div className="float-mid absolute bottom-[6%] right-[4%] w-[22%]" style={{ transform: `translateY(${y * -0.16}px)` }}>
            <PhoneArt className="w-full drop-shadow-[0_20px_30px_rgba(11,27,58,.35)]" />
          </div>
          <div className="float-slow absolute bottom-[4%] left-[2%] w-[42%]" style={{ transform: `translateY(${y * -0.12}px)` }}>
            <SpeakerArt className="w-full drop-shadow-[0_20px_30px_rgba(11,27,58,.35)]" />
          </div>
          <span className="float-mid absolute right-[2%] top-[6%] rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 shadow-lg" style={{ transform: `translateY(${y * -0.1}px)` }}>
            {tr('We buy used gadgets')}
          </span>
        </Reveal>
      </div>
    </section>
  )
}

function Brands() {
  return (
    <div className="overflow-hidden border-y border-oat-200 bg-white py-4" aria-hidden="true">
      <div className="marquee flex w-max gap-12 whitespace-nowrap">
        {[...BRANDS, ...BRANDS].map((b, i) => (
          <span key={i} className="flex items-center gap-12 font-display text-xl font-semibold text-navy-900/70">{b}<span className="text-brand-400">•</span></span>
        ))}
      </div>
    </div>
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
    <section className="container-x py-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map(({ i: I, t, d }, n) => (
          <Reveal key={t} delay={n * 80}>
            <div className="card flex h-full items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700"><I className="h-5 w-5" /></span>
              <div className="leading-tight"><p className="text-sm font-semibold text-navy-900">{tr(t)}</p><p className="mt-0.5 text-xs text-slate-500">{tr(d)}</p></div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const TILES = [
  { to: '/shop?category=laptops', label: 'Laptops', d: 'HP, Apple, Dell, Lenovo and more', art: LaptopArt },
  { to: '/shop?category=phones', label: 'Phones', d: 'Smartphones and tablets', art: PhoneArt },
  { to: '/shop?q=JBL', label: 'JBL Speakers', d: 'Loud, clear, built to last', art: SpeakerArt },
  { to: '/shop?category=desktops', label: 'Desktops & Monitors', d: 'Computers, screens and more', art: MonitorArt },
]

function Categories() {
  const tr = useT()
  return (
    <section className="container-x py-12 sm:py-16">
      <Reveal className="max-w-2xl">
        <p className="eyebrow">{tr('What we have')}</p>
        <h2 className="mt-2 text-3xl text-navy-900 sm:text-5xl">{tr('Everything in one place')}</h2>
      </Reveal>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {TILES.map(({ to, label, d, art: Art }, n) => (
          <Reveal key={to} delay={n * 90} from={n % 2 ? 'right' : 'left'}>
            <Link to={to} className="group card flex h-full flex-col overflow-hidden p-4 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgba(143,67,57,.4)] sm:p-5">
              <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-gradient-to-br from-oat-100 to-brand-100 p-4">
                <Art className="w-4/5 transition duration-500 group-hover:scale-110 group-hover:-rotate-2" />
              </div>
              <h3 className="mt-4 text-base font-bold text-navy-900 sm:text-lg">{tr(label)}</h3>
              <p className="mt-1 hidden text-sm text-slate-500 sm:block">{tr(d)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 transition-all group-hover:gap-2">{tr('Explore')} <ArrowRight className="h-4 w-4" /></span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const STEPS = [
  { icon: Monitor, t: 'Screens and monitors', d: 'Sharp displays for work, study and play.' },
  { icon: Keyboard, t: 'Keyboards and mice', d: 'Comfortable accessories that last.' },
  { icon: HardDrive, t: 'SSDs and storage', d: 'Faster boot and more room for your files.' },
  { icon: Wifi, t: 'Routers and networking', d: 'Stay connected at home and at the office.' },
]

/** Sticky scroll scene: the desk assembles piece by piece as you scroll. */
function SetupBuilder() {
  const tr = useT()
  const [ref, p] = useSectionProgress<HTMLDivElement>()
  const m = ease(p, 0, 0.18), k = ease(p, 0.18, 0.36), ms = ease(p, 0.36, 0.54), up = ease(p, 0.54, 0.72)
  const step = p < 0.18 ? 0 : p < 0.36 ? 1 : p < 0.54 ? 2 : 3
  const bar = Math.min(1, p / 0.72)
  const cur = STEPS[step]
  return (
    <section ref={ref} className="relative h-[200vh] bg-navy-950 text-white">
      <div className="sticky flex items-center overflow-hidden py-5" style={{ top: 'var(--hdr)', height: 'calc(100svh - var(--hdr))' }}>
        <div className="hero-grid absolute inset-0" />
        <div className="absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-400/20 blur-[140px]" />
        <div className="container-x relative flex flex-col gap-5 lg:grid lg:grid-cols-[1fr_1.3fr] lg:items-center lg:gap-8">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-brand-300">{tr('Build your setup')}</p>
            <h2 className="mt-2 text-2xl leading-tight sm:text-5xl lg:mt-4">{tr('Everything for your desk, in one shop.')}</h2>
            <div className="mt-4 lg:hidden">
              <div className="flex gap-2">
                {STEPS.map(({ icon: I, t }, i) => (
                  <span key={t} className={`grid h-10 w-10 place-items-center rounded-xl transition duration-300 ${i <= step ? 'bg-brand-300 text-navy-900' : 'bg-white/10 text-slate-400'}`}><I className="h-5 w-5" /></span>
                ))}
              </div>
              <div className="mt-3 min-h-[4.5rem] rounded-2xl border border-brand-300/40 bg-white/[.07] p-3.5">
                <p className="font-display font-semibold">{tr(cur.t)}</p>
                <p className="mt-1 text-sm text-slate-300">{tr(cur.d)}</p>
              </div>
            </div>
            <div className="mt-8 hidden space-y-3 lg:block">
              {STEPS.map(({ icon: I, t, d }, i) => (
                <div key={t} className={`flex gap-4 rounded-2xl border p-4 transition duration-300 ${i === step ? 'border-brand-300/50 bg-white/[.07]' : 'border-transparent opacity-40'}`}>
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition ${i <= step ? 'bg-brand-300 text-navy-900' : 'bg-white/10 text-slate-400'}`}><I className="h-5 w-5" /></span>
                  <div><p className="font-display font-semibold">{tr(t)}</p>{i === step && <p className="mt-1 text-sm text-slate-300">{tr(d)}</p>}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/10 lg:mt-6"><div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-oat-200" style={{ width: `${bar * 100}%` }} /></div>
          </div>
          <div className="relative order-1 mx-auto aspect-[4/3] w-full max-w-[min(620px,calc((100svh-var(--hdr))*0.55))] lg:order-2 lg:max-w-[620px]">
            <div className="absolute inset-x-[10%] bottom-[6%] h-[10%] rounded-[50%] bg-brand-400/40 blur-3xl" style={{ opacity: m }} />
            <div className="absolute left-[12%] top-[2%] w-[76%]" style={{ opacity: m, transform: `translateY(${(1 - m) * 80}px) scale(${0.85 + m * 0.15})` }}>
              <MonitorArt className="w-full drop-shadow-[0_40px_60px_rgba(227,161,150,.4)]" />
            </div>
            <div className="absolute bottom-[4%] left-[14%] w-[58%]" style={{ opacity: k, transform: `translateX(${(1 - k) * -140}px)` }}>
              <KeyboardArt className="w-full drop-shadow-[0_20px_30px_rgba(0,0,0,.5)]" />
            </div>
            <div className="absolute bottom-[5%] right-[12%] w-[11%]" style={{ opacity: ms, transform: `translateX(${(1 - ms) * 140}px) rotate(${(1 - ms) * 30}deg)` }}>
              <MouseArt className="w-full" />
            </div>
            <div className="absolute left-0 top-[30%] w-[22%]" style={{ opacity: up, transform: `translateY(${(1 - up) * 60}px)` }}>
              <SsdArt className="w-full drop-shadow-2xl" />
            </div>
            <div className="absolute right-0 top-[26%] w-[24%]" style={{ opacity: up, transform: `translateY(${(1 - up) * -60}px)` }}>
              <RouterArt className="w-full drop-shadow-2xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Services() {
  const tr = useT()
  const { settings } = useStore()
  return (
    <section className="container-x py-12 sm:py-16">
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Reveal from="left">
          <div className="relative h-full overflow-hidden rounded-[2rem] bg-navy-900 p-7 text-white sm:p-10">
            <div className="hero-grid absolute inset-0" />
            <div className="pointer-events-none absolute -right-10 bottom-0 w-52 opacity-90 sm:w-72"><DeviceFor slug="laptops" className="w-full float-slow" /></div>
            <div className="relative max-w-md">
              <p className="eyebrow !text-brand-300">{tr('Sell to us')}</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">{tr('We buy your used gadgets')}</h2>
              <p className="mt-4 text-slate-300">{tr('Laptops, phones, speakers and more. Send photos, tell us what you have, and get a fair price quote on WhatsApp.')}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/sell" className="btn-blush">{tr('Get a quote')} <ArrowRight className="h-4 w-4" /></Link>
                <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I want to sell: ')} target="_blank" rel="noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4" /> {tr('Chat on WhatsApp')}</a>
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal from="right" delay={120}>
          <div className="card flex h-full flex-col justify-between bg-gradient-to-br from-white to-brand-50 p-7 sm:p-8">
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-700"><Car className="h-6 w-6" /></span>
              <p className="eyebrow mt-5">{tr('Also from G.Home')}</p>
              <h3 className="mt-2 text-2xl text-navy-900">{tr('Cars for sale and car rental')}</h3>
              <p className="mt-2 text-slate-600">{tr('Need a car? We also sell cars and rent them out in Kigali.')}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/cars" className="btn-dark">{tr('Cars for sale')}</Link>
              <Link to="/rentals" className="btn-outline"><KeyRound className="h-4 w-4" /> {tr('Car rental')}</Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ProductRow({ eyebrow, title, items, ratings }: { eyebrow: string; title: string; items: Product[] | null; ratings: ReturnType<typeof useRatings> }) {
  const tr = useT()
  if (items && items.length === 0) return null
  return (
    <section className="container-x py-10">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">{eyebrow}</p><h2 className="mt-2 text-3xl text-navy-900 sm:text-5xl">{title}</h2></div>
        <Link to="/shop" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 transition-all hover:gap-2">{tr('View all')} <ArrowRight className="h-4 w-4" /></Link>
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {items === null ? Array.from({ length: 4 }, (_, i) => <ProductSkeleton key={i} />) : items.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 90}><ProductCard p={p} rating={ratings[p.id]} /></Reveal>
        ))}
      </div>
    </section>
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
    <section className="container-x py-14">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center">{tr('How it works')}</p>
        <h2 className="mt-2 text-3xl text-navy-900 sm:text-5xl">{tr('Simple, fast, honest')}</h2>
      </Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {steps.map(({ i: I, t, d }, n) => (
          <Reveal key={t} delay={n * 120} from="zoom">
            <div className="card relative h-full p-7">
              <span className="absolute right-6 top-4 font-display text-6xl font-bold text-brand-200">{n + 1}</span>
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-700"><I className="h-7 w-7" /></span>
              <h3 className="mt-6 text-xl font-bold text-navy-900">{tr(t)}</h3>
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
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-100 via-oat-100 to-brand-200 px-6 py-14 text-center sm:px-16">
          <div className="pointer-events-none absolute -left-6 bottom-0 hidden w-40 sm:block"><PhoneArt className="float-mid w-full" /></div>
          <div className="pointer-events-none absolute -right-6 bottom-0 hidden w-56 sm:block"><SpeakerArt className="float-slow w-full" /></div>
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl text-navy-900 sm:text-5xl">{tr("Can't find what you need?")}</h2>
            <p className="mt-4 text-lg text-slate-700">{tr("Tell us the model and your budget. We'll send photos and prices straight to your WhatsApp.")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I am looking for: ')} target="_blank" rel="noreferrer" className="btn-primary !py-3.5 text-base"><MessageCircle className="h-5 w-5" /> {tr('Message us on WhatsApp')}</a>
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
      <Brands />
      <TrustStrip />
      <Categories />
      <ProductRow eyebrow={tr('Hand-picked')} title={tr('Featured products')} items={featured} ratings={ratings} />
      <SetupBuilder />
      <ProductRow eyebrow={tr('Just in')} title={tr('New arrivals')} items={latest} ratings={ratings} />
      <Services />
      <HowItWorks />
      <Cta />
    </>
  )
}
