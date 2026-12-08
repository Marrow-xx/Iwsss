# Innovative Works

Immersive lifestyle store for Ghana: bags, books, stationery, body care and home care. Prices in GH₵, Mobile Money and card payments (Paystack).

## Run it

```bash
npm install
cp .env.example .env          # point DATABASE_URL and DIRECT_URL at a PostgreSQL database
npx prisma migrate deploy     # create the tables
npm run db:seed               # load the starting catalogue (only if the products table is empty)
npm run dev                   # http://localhost:3000
```

Node 20+ and PostgreSQL required. `npm run build` also runs the migrations and the seed, so a fresh Supabase database sets itself up on the first Vercel deploy.

## Going live on Vercel + Supabase

1. **Supabase:** create a project (region: London or Frankfurt, closest to Ghana).
2. **Vercel:** import the GitHub repository, then add these under Settings → Environment Variables (see `.env.example` for where each value comes from):
   `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, `ADMIN_EMAILS`, `NEXT_PUBLIC_SITE_URL`, and when ready `PAYSTACK_SECRET_KEY`, `RESEND_API_KEY`, `MAIL_FROM`.
3. Redeploy. The build creates the tables, the public `product-photos` bucket and the starting catalogue.
4. Register on the site with the email you put in `ADMIN_EMAILS`; the account page then shows **Open the admin**.
5. Paystack: set the webhook URL to `https://<your-site>/api/payments/paystack/webhook`.

## Build phases

| # | Phase | Status |
|---|-------|--------|
| 1 | Design system, typography, colours, architecture | Done |
| 2 | Navigation and homepage | Done |
| 3 | About, Gallery, Collections, Media, Seasonal effects | Done |
| 4 | Catalogue and product pages | Done |
| 5 | Cart, wishlist, checkout | Done |
| 6 | Authentication and accounts | Done |
| 7 | Admin dashboard (products, images, stock, orders) | Done |
| 8 | PostgreSQL (Supabase) + Prisma, photo storage, Paystack | Done |
| 9 | Responsive, accessibility, performance and journey testing | Next |

## Where things live

```
src/
  app/                 routes (App Router). api/ holds API routes
  styles/globals.css   design tokens: colours, type scale, easing, shadows
  lib/
    site.ts            store name, nav, contact details
    catalog/           product types, seed data, query functions
    cart/              cart + wishlist stores (persisted in the browser)
    money.ts           GH₵ formatting (prices are stored in pesewas)
  components/
    ui/                buttons, icons
    motion/            GSAP/Framer helpers: reveals, split text, cursor, magnetic, smooth scroll
    layout/            header, mobile menu, search, cart drawer, footer
    home/              homepage sections
    product/           product card, product image, buy box
prisma/schema.prisma   full data model (products, variants, orders, payments, seasons, videos, users)
public/products/       optimised product photos (WebP)
```

## Design system

- Colours: ivory `#f7f2e9`, cream `#efe7d9`, sand `#e3d6c2`, taupe `#a8977f`, espresso `#2a201a`, olive `#636847`, sage `#a5a88c`, terracotta `#b0644a`, burgundy `#6b2a30`.
- Type: Cormorant Garamond (headings, editorial), Manrope (UI, product info).
- Photography: every product photo is shown on the same cream tile with a multiply blend, and backgrounds were balanced to white, so the catalogue reads as one shoot. New uploads should be on a plain white or light background.
- Motion rules: pointer effects run only on mouse/trackpad devices; phones get scroll-driven parallax instead. `prefers-reduced-motion` turns effects off. Nothing animates in a loop.

## Sample data

Prices and stock in `src/lib/catalog/seed-data.ts` are placeholders. The four books are sample titles with generated covers until real book photos arrive. From phase 7 all of this is edited in the admin dashboard.

## Editable content (in code)

- `src/lib/content/about.ts`: About page words and flip cards
- `src/lib/content/gallery.ts`: which products appear in the gallery
- `src/lib/content/collections.ts`: curated sets and their exploded-view layout
- `src/lib/content/media.ts`: films in the media ribbon (`public/media/` holds sample films made from product photos)
- `src/lib/content/seasons.ts`: seasons, their dates, colours, banners and products. The page shows whichever season today falls in.

## Payments (Paystack, Ghana)

Checkout works end to end without keys: orders are saved as **awaiting payment** and nothing is charged. To switch on Mobile Money and card payments:

1. Create a Paystack account for Ghana and copy the keys from Settings → API Keys & Webhooks.
2. Put them in `.env`:
   ```
   PAYSTACK_SECRET_KEY=sk_test_...        # sk_live_... when you go live
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```
3. In the Paystack dashboard set the webhook URL to `https://your-domain.com/api/payments/paystack/webhook`.

How it's kept safe:
- Prices are recalculated on the server from the catalogue; the browser's prices are ignored.
- An order is marked **paid** only after the server asks Paystack directly and the amount and currency match.
- Webhooks are rejected unless the `x-paystack-signature` HMAC matches.
- Order pages need a secret link token, so order numbers can't be guessed.

Orders, payments, customers and products are stored in PostgreSQL (`prisma/schema.prisma`). Delivery fees live in `src/lib/delivery.ts` (sample values).

## Customer accounts (phase 6)

- `/account`: sign in or register; when signed in, tabs for orders, saved addresses, wishlist and details.
- Passwords are hashed with scrypt. Sessions are signed, httpOnly cookies that last 30 days. Changing or resetting a password signs out every other device.
- Sign-in, registration and password reset are rate limited.
- Orders placed while signed in are linked to the account; checkout fills in the name, email, phone and default address.
- The wishlist merges the hearts on the device with the account's, so it follows the customer between devices.
- **Store owner:** list your email in `ADMIN_EMAILS` (comma separated). That account gets the admin role used by the phase 7 dashboard.
- **Password reset email:** set `RESEND_API_KEY` and `MAIL_FROM` (a sender on a domain verified with Resend). Without them no email is sent: the reset link is only written to the server log.
- Set `AUTH_SECRET` in production (`openssl rand -base64 32`). The site refuses to sign anyone in without it.

Rate limits are stored in the database so they hold across all of Vercel's servers.

## Admin dashboard (phase 7)

Sign in with an email listed in `ADMIN_EMAILS`, then open `/admin` (there's also a button on the account page).

- **Overview:** orders to pack, orders awaiting payment, sales in the last 30 days, products running low.
- **Products:** add, edit, hide or delete products; prices, "was" prices, stock, options (colour, scent, size) with their own stock, price and photo; featured flag. Photo uploads are resized, saved as WebP and (optionally) brightened so the background matches the shop's white.
- **Orders:** filter by status, search, see items, address, contact (call, WhatsApp, email) and payments, and move an order through Paid → Packing → On its way → Delivered. Marking an unpaid order as paid needs a tick confirming the money arrived outside the site; it's recorded as a manual payment.
- Stock is taken off once, when an order becomes paid (by Paystack or by hand). Cancelling doesn't put stock back yet; adjust it on the product.

Products are saved in PostgreSQL and uploaded photos in Supabase Storage. Without Supabase Storage settings (local development only) photos are saved in `.data/uploads/`.
