# E-commerce MVP

Full-stack ecommerce store built with Next.js 16, PostgreSQL, Auth.js, Mercado Pago, and Correios shipping quotes.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui
- **PostgreSQL** + Prisma ORM
- **Auth.js** — customer login (email/password + Google), admin login (email/password), guest checkout
- **next-intl** — PT-BR (default) and EN
- **Mercado Pago** Checkout Pro (mock flow when token is missing)
- **Correios** PAC/SEDEX quotes (mock when API credentials are missing)

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

Required for local development:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string ([Neon](https://neon.tech) recommended) |
| `AUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `AUTH_URL` | `http://localhost:3000` |

Optional integrations:

- **Google OAuth** — `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- **Mercado Pago** — `MERCADOPAGO_ACCESS_TOKEN` (sandbox token for testing)
- **Correios** — `CORREIOS_API_USER`, `CORREIOS_API_PASSWORD`, `CORREIOS_API_CONTRACT`
- **Resend** — `RESEND_API_KEY`, `EMAIL_FROM`

### 3. Database setup

```bash
npm run db:push
npm run db:seed
```

Seed creates:

- Admin user (default: `admin@example.com` / `admin123456`)
- 3 categories and 3 sample products

Override seed credentials with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the store redirects to `/pt-BR`.

## Routes

### Storefront

| Route | Description |
|-------|-------------|
| `/pt-BR` | Home |
| `/pt-BR/products` | Product catalog |
| `/pt-BR/categories/[slug]` | Category page |
| `/pt-BR/products/[slug]` | Product detail |
| `/pt-BR/cart` | Shopping cart |
| `/pt-BR/checkout` | Checkout (guest or logged in) |
| `/pt-BR/wishlist` | Wishlist (login required) |
| `/pt-BR/login` | Customer login |
| `/pt-BR/register` | Customer registration |
| `/pt-BR/account` | Account and order history |

English locale is available at `/en/...`.

### Admin

| Route | Description |
|-------|-------------|
| `/admin/login` | Admin login |
| `/admin` | Dashboard |
| `/admin/products` | Manage products |
| `/admin/categories` | Manage categories |
| `/admin/orders` | Manage orders |

## Features

- **Guest cart** stored in HTTP-only cookie; merged into user cart on sign-in
- **Wishlist** toggle on product cards and detail pages
- **Checkout** — 3 steps: address → shipping (PAC/SEDEX, cheapest pre-selected) → Mercado Pago
- **Admin panel** — CRUD for products/categories, order status updates
- **i18n** — localized product names and UI strings

## Mercado Pago webhook

Point your sandbox webhook to:

```
POST /api/webhooks/mercadopago
```

Set `MERCADOPAGO_WEBHOOK_SECRET` when configuring production webhooks.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed sample data |
| `npm run db:studio` | Open Prisma Studio |

## Project structure

```
src/
  app/
    [locale]/          # Storefront (i18n)
    admin/             # Admin panel
    api/               # REST endpoints (cart, checkout, webhooks)
  components/          # UI and feature components
  lib/                 # Auth, cart, shipping, payments
  i18n/                # next-intl routing
messages/              # Translation files
prisma/                # Schema and seed
```
