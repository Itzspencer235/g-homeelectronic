# G.Home of Electronic — website

Website for **G.HOME OF ELECTRONIC Ltd** (KN 84 Street, Kigali, Rwanda, open 24 hours). The shop sells laptops, phones, JBL speakers and accessories, buys used gadgets at a fair price, sells and buys cars, and rents cars out.

> *All we do is make life easier with technology.*

**Stack:** React + TypeScript + Vite + Tailwind CSS · Supabase (database, login, storage, edge function) · Cloudinary (product and car photos) · Brevo (email) · Netlify (hosting)

The backend (database design, ordering edge function, admin dashboard, AI helpers) started from the Loyal Tech shop, with its own brand and its **own new Supabase project**. The design is different: orange, navy and sky blue taken from the shop logo, heavy condensed headlines and chunky offset-shadow buttons.

## What the site does

| Customers | Staff dashboard (`/ghome/admin`, not linked on the public site) |
|---|---|
| Shop for laptops, phones, JBL speakers and accessories, with search, filters, wishlist and compare | Products, orders, reviews, requests, messages, reports, promo codes, settings |
| Cart and checkout; the order goes to the database and to WhatsApp | Cars for sale, car rentals, rental bookings, sell-to-us requests |
| **Cars for sale:** photos, price and details, ask on WhatsApp | One-tap WhatsApp reply to each customer |
| **Car rental:** pick a car and dates, send a booking request | Excel reports, PDF invoices |
| **Sell to us:** send photos of a used gadget or car and get a quote | Installable on a phone (Add to Home Screen) |
| Request a product, track an order, customer account | |
| Kinyarwanda, English and French (switcher in the header) | |

Contact details live in the `settings` table (phone, WhatsApp, address, hours) and can be edited in *Dashboard → Settings*. Shop WhatsApp: +250 787 548 223.

## Setting up the database (new Supabase project)

The Supabase project **g-home-electronic** (`qwxqjbggvqvxgikfmmtm`, eu-west-1) is already created, with the schema applied and the `storefront` function deployed. To set up a fresh project instead:

1. Create a project, then **SQL Editor** → paste `supabase/setup.sql` → **Run** (once).
2. **Edge Functions** → deploy `supabase/functions/storefront/index.ts` as `storefront` with **Verify JWT** turned off (the function checks admins itself).
3. **Edge Functions → Secrets**: `GEMINI_API_KEY`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
4. **Authentication → URL Configuration**: Site URL = the Netlify address; Redirect URLs = `https://YOUR-SITE/**` and `https://YOUR-SITE/account`.
5. Add the admin email addresses to the `admins` table.
6. Netlify environment variables (same names as `web/.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_CLOUDINARY_CLOUD_NAME` → trigger a deploy.

`web/.env.example` holds this project's public URL and publishable key (safe in the browser). Secrets (Brevo, Gemini, Cloudinary secret) are never stored in the repository; add them as Edge Function secrets.

## Run locally

```bash
cd web
cp .env.example .env     # fill in the three values
npm install
npm run dev
```

`VITE_DEMO=1 npm run dev` starts a demo with sample data and no backend, useful for checking the design.

## Deploy (Netlify)

`netlify.toml` already sets base `web`, build `npm run build`, publish `dist` and single-page routing. The edge functions in `web/netlify/edge-functions` add link previews, `sitemap.xml` and `robots.txt`; they read the same `VITE_SUPABASE_*` variables.

## Design notes

- Colours are theme tokens in `web/src/index.css`: `brand-*` is the logo orange, `navy-*` the deep navy, `sky-brand` / `sky-soft` the light blue background.
- Headlines use Anton (`font-impact`); body text uses Inter. The `extrude` and `extrude-orange` utilities give the logo's 3D lettering.
- Translations are in `web/src/lib/i18n-rw.ts` and `i18n-fr.ts`, keyed by the English text. A new English sentence needs one line in each file.
- Logo files are in `web/public` (`logo-full.webp`, `logo-mark.webp`, icons).
