import { useEffect, useRef, useState } from 'react'
import { LANGS, useI18n, useT } from '../lib/i18n'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, Clock, Download, Share, Heart, LayoutDashboard, Mail, PackageSearch, User, MapPin, Menu, MessageCircle, Phone, Search, ShoppingCart, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { waLink } from '../lib/format'
import { FacebookIcon, Instagram, Logo } from './ui'
import { useScrollY } from './Motion'
import Assistant from './Assistant'
import CompareBar from './CompareBar'
import { ADMIN } from '../lib/adminPath'
import { useInstall } from '../lib/pwa'

const NAV = [
  { to: '/shop', label: 'Shop' },
  { to: '/cars', label: 'Cars' },
  { to: '/rentals', label: 'Car rental' },
  { to: '/sell', label: 'Sell to us' },
  { to: '/request', label: 'Request a product' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

/** Name of the shop's Facebook page (shown as text; no link until the owner shares the page address). */
const FACEBOOK_NAME = 'G. Home of Electronics and service'

function LangSwitch({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useI18n()
  return (
    <div role="group" aria-label="Language" className={`flex items-center rounded-full p-0.5 text-xs font-bold ${dark ? 'bg-white/10' : 'bg-sky-soft border-2 border-navy-900/10'}`}>
      {LANGS.map((l) => (
        <button key={l.code} onClick={() => setLang(l.code)} title={l.label} aria-pressed={lang === l.code}
          className={`rounded-full px-2.5 py-1.5 transition ${lang === l.code ? (dark ? 'bg-brand-500 text-navy-900' : 'bg-navy-900 text-white') : dark ? 'text-sky-brand hover:text-white' : 'text-slate-500 hover:text-navy-900'}`}>
          {l.short}
        </button>
      ))}
    </div>
  )
}

function Header() {
  const tr = useT()
  const { cartCount, wishlist, settings, session, profile, isAdmin } = useStore()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const loc = useLocation()
  // Publish the header's height as --hdr so sticky scroll scenes start just below it
  const barRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = barRef.current
    if (!el || !('ResizeObserver' in window)) return
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--hdr', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const scrolled = useScrollY() > 24
  useEffect(() => { setOpen(false) }, [loc.pathname])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    nav(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
  }

  return (
    <header className="sticky top-0 z-40">
      <div ref={barRef}>
      {/* Thin navy strip: opening hours, address and phone at a glance */}
      <div className="bg-navy-950 text-xs font-semibold text-sky-brand">
        <div className="container-x flex items-center justify-center gap-x-5 gap-y-1 py-1.5 sm:justify-between">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-green-400" /> {tr(settings.hours)}</span>
          <span className="hidden items-center gap-1.5 sm:flex"><MapPin className="h-3.5 w-3.5 text-brand-400" /> {settings.address}</span>
          <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hidden items-center gap-1.5 hover:text-white md:flex"><Phone className="h-3.5 w-3.5 text-brand-400" /> {settings.phone}</a>
        </div>
      </div>
      {settings.announcement && (
        <div className="bg-brand-500 text-center text-xs font-bold text-navy-900">
          <div className="container-x flex items-center justify-center gap-2 py-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" /> {tr(settings.announcement)}
          </div>
        </div>
      )}
      <div className={`border-b-4 border-brand-500 bg-white transition-shadow duration-300 ${scrolled ? 'shadow-[0_10px_30px_-12px_rgba(11,27,58,.35)]' : ''}`}>
        <div className="container-x flex h-[68px] items-center gap-4">
          <Logo />
          <form onSubmit={submit} className="relative mx-4 hidden flex-1 md:block lg:mx-8">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr('Search laptops, phones, JBL speakers, accessories…')} className="input !py-2.5 pl-11" />
          </form>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <div className="mr-1 hidden sm:block"><LangSwitch /></div>
            {isAdmin && (
              <Link to={ADMIN} className="mr-1 hidden h-10 items-center gap-1.5 rounded-xl border-2 border-navy-900 bg-navy-900 px-4 text-sm font-bold text-white hover:bg-navy-800 md:flex">
                <LayoutDashboard className="h-4 w-4" /> {tr('Staff dashboard')}
              </Link>
            )}
            <Link to="/account" className="relative hidden h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold text-navy-900 hover:bg-brand-50 sm:flex" aria-label={tr('My account')}>
              {session ? <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy-900 text-xs font-bold text-white">{(profile?.full_name || session.user.email || '?')[0].toUpperCase()}</span> : <User className="h-5 w-5" />}
              <span className="hidden md:inline">{session ? tr('Account') : tr('Sign in')}</span>
            </Link>
            <Link to="/wishlist" className="relative grid h-11 w-11 place-items-center rounded-xl text-navy-900 hover:bg-brand-50" aria-label={tr('Wishlist')}>
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{wishlist.length}</span>}
            </Link>
            <Link to="/cart" className="relative grid h-11 w-11 place-items-center rounded-xl text-navy-900 hover:bg-brand-50" aria-label={tr('Cart')}>
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-extrabold text-navy-900">{cartCount}</span>}
            </Link>
            <button onClick={() => setOpen((o) => !o)} className="grid h-11 w-11 place-items-center rounded-xl border-2 border-navy-900 bg-brand-500 text-navy-900 shadow-[2px_2px_0_0_#0b1b3a] lg:hidden" aria-label={tr('Menu')}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <nav className="hidden bg-navy-900 lg:block">
          <div className="container-x flex h-12 items-center gap-1">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `relative whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-extrabold uppercase tracking-wide transition ${isActive ? 'bg-brand-500 text-navy-900' : 'text-white hover:bg-white/10 hover:text-brand-400'}`}>
                {tr(n.label)}
              </NavLink>
            ))}
            <NavLink to="/track" className={({ isActive }) => `ml-auto hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold transition xl:flex ${isActive ? 'bg-brand-500 text-navy-900' : 'text-sky-brand hover:text-white'}`}><PackageSearch className="h-4 w-4 text-brand-400" /> {tr('Track order')}</NavLink>
          </div>
        </nav>
      </div>
      </div>
      {open && (
        <div className="max-h-[calc(100svh-120px)] overflow-y-auto border-b-4 border-brand-500 bg-white shadow-xl lg:hidden">
          <div className="container-x space-y-1 py-4">
            <div className="mb-3 flex items-center justify-between sm:hidden"><span className="text-sm font-semibold text-slate-500">{tr('Language')}</span><LangSwitch /></div>
            <form onSubmit={submit} className="relative mb-3 md:hidden">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr('Search products…')} className="input pl-11" />
            </form>
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `block rounded-xl px-4 py-3 font-extrabold uppercase tracking-wide ${isActive ? 'bg-brand-500 text-navy-900' : 'text-navy-900 hover:bg-brand-50'}`}>{tr(n.label)}</NavLink>
            ))}
            <NavLink to="/track" className="flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-navy-900 hover:bg-brand-50"><PackageSearch className="h-4 w-4" /> {tr('Track order')}</NavLink>
            <NavLink to="/account" className="flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-navy-900 hover:bg-brand-50"><User className="h-4 w-4" /> {session ? tr('My account') : tr('Sign in')}</NavLink>
            <InstallApp className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left font-bold text-brand-700 hover:bg-brand-50" />
            {isAdmin && <NavLink to={ADMIN} className="flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-3 font-semibold text-white"><LayoutDashboard className="h-4 w-4" /> {tr('Staff dashboard')}</NavLink>}
            <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic!')} target="_blank" rel="noreferrer" className="btn-whatsapp mt-2 w-full">
              <MessageCircle className="h-4 w-4" /> {tr('Chat on WhatsApp')}
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

/** "Install app" — uses the browser's own install prompt, or shows the Add to Home Screen steps on iPhone. */
function InstallApp({ className }: { className: string }) {
  const tr = useT()
  const { mode, install } = useInstall()
  const [help, setHelp] = useState(false)
  if (!mode) return null
  return (
    <>
      <button type="button" className={className} onClick={() => (mode === 'prompt' ? install() : setHelp((h) => !h))}>
        <Download className="h-4 w-4" /> {tr('Install app')}
      </button>
      {help && (
        <p className="rounded-xl bg-slate-100 p-3 text-sm font-normal text-slate-700">
          {tr('On iPhone: tap')} <Share className="mx-1 inline h-4 w-4" /> {tr('then “Add to Home Screen”.')}
        </p>
      )}
    </>
  )
}

function Footer() {
  const tr = useT()
  const { settings } = useStore()
  const link = 'hover:text-brand-400'
  return (
    <footer className="relative mt-24 overflow-hidden border-t-8 border-brand-500 bg-navy-900 text-sky-brand">
      <div className="hero-grid absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[24rem] w-[24rem] rounded-full border-[48px] border-brand-500/20" />
      <div className="container-x relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 text-sm leading-relaxed">{tr('Laptops, phones, JBL speakers and accessories, used-gadget buy-back, cars for sale and car rental, all in Kigali.')}</p>
          <p className="mt-3 font-impact text-lg text-brand-400">{tr('All we do is make life easier with technology.')}</p>
          <div className="mt-5 flex gap-2">
            <a href={waLink(settings.whatsapp, 'Hello G.Home of Electronic!')} target="_blank" rel="noreferrer" aria-label={tr('WhatsApp')} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 hover:bg-[#25D366] hover:text-navy-900"><MessageCircle className="h-4 w-4" /></a>
            {settings.instagram && <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noreferrer" aria-label={tr('Instagram')} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 hover:bg-brand-500 hover:text-navy-900"><Instagram className="h-4 w-4" /></a>}
            {settings.email && <a href={`mailto:${settings.email}`} aria-label={tr('Email')} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 hover:bg-brand-500 hover:text-navy-900"><Mail className="h-4 w-4" /></a>}
          </div>
        </div>
        <div>
          <h3 className="font-impact text-lg uppercase tracking-wide text-white">{tr('Shop')}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/shop?category=laptops" className={link}>{tr('Laptops')}</Link></li>
            <li><Link to="/shop?category=phones" className={link}>{tr('Phones & Tablets')}</Link></li>
            <li><Link to="/shop?q=JBL" className={link}>{tr('JBL Speakers')}</Link></li>
            <li><Link to="/shop?category=accessories" className={link}>{tr('Accessories')}</Link></li>
            <li><Link to="/cars" className={link}>{tr('Cars for sale')}</Link></li>
            <li><Link to="/rentals" className={link}>{tr('Car rental')}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-impact text-lg uppercase tracking-wide text-white">{tr('Company')}</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/sell" className={link}>{tr('Sell to us')}</Link></li>
            <li><Link to="/request" className={link}>{tr('Request a product')}</Link></li>
            <li><Link to="/track" className={link}>{tr('Track my order')}</Link></li>
            <li><Link to="/about" className={link}>{tr('About us')}</Link></li>
            <li><Link to="/faq" className={link}>{tr('FAQ')}</Link></li>
            <li><Link to="/contact" className={link}>{tr('Contact')}</Link></li>
            <li><Link to="/account" className={link}>{tr('My account')}</Link></li>
            <li><Link to="/wishlist" className={link}>{tr('Wishlist')}</Link></li>
            <li><InstallApp className="flex items-center gap-2 hover:text-brand-400" /></li>
          </ul>
        </div>
        <div>
          <h3 className="font-impact text-lg uppercase tracking-wide text-white">{tr('Visit us')}</h3>
          <ul className="mt-4 space-y-3.5 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />{settings.address}</li>
            <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" /><a href={`tel:${settings.phone.replace(/\s/g, '')}`} className={link}>{settings.phone}</a></li>
            <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />{tr(settings.hours)}</li>
            <li className="flex gap-3"><FacebookIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />{FACEBOOK_NAME}</li>
            {settings.email && <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" /><a href={`mailto:${settings.email}`} className={`break-all ${link}`}>{settings.email}</a></li>}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs">
          <span>© {new Date().getFullYear()} G.Home of Electronic Ltd. All rights reserved.</span>
          <span>{tr('Prices in Rwandan Francs (RWF)')}</span>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const tr = useT()
  const { settings, toast } = useStore()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <Assistant />
      <CompareBar />
      <a
        href={waLink(settings.whatsapp, 'Hello G.Home of Electronic, I would like some help.')}
        target="_blank" rel="noreferrer" aria-label={tr('Chat on WhatsApp')}
        className="pulse-ring fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl border-2 border-navy-900 bg-[#25D366] py-3 pl-4 pr-5 font-extrabold text-navy-900 shadow-[4px_4px_0_0_#0b1b3a] transition hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-navy-900"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.3 15.1 0 12 0 5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.6-8.4z" /></svg>
        <span className="hidden sm:inline">{tr('WhatsApp us')}</span>
      </a>
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl border-2 border-brand-500 bg-navy-900 px-5 py-3 text-sm font-bold text-white shadow-2xl">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-400" />{toast}</span>
        </div>
      )}
    </div>
  )
}
