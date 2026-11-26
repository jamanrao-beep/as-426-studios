# Table Secret — Web Platform & Backend API

The web platform and backend engine for **Table Secret**, powering both the web application and the native mobile app.

- **Production URL**: [https://as-426-studios-2026.vercel.app](https://as-426-studios-2026.vercel.app)
- **Sister Repository**: [Table Secret Mobile App](../Table%20secret) (Expo React Native for iOS & Android)
- **Architecture Documentation**: [ARCHITECTURE.md](./ARCHITECTURE.md) (Detailed separation of Backend vs Frontend)

---

## What Lives in this Repository

This repository houses two interconnected systems:

### 1. The Backend API & Database
- **31 REST Endpoints** (`app/api/*`): Auth, Orders, Menu, Restaurants, Payments, Service Requests, Staff, Sales, Analytics, Push Notifications, App Controls.
- **Database Layer** (`db/*`, `drizzle/*`): Drizzle ORM supporting MySQL (Hostinger/AWS) and local SQLite.
- **Server Services** (`lib/*`): RBAC enforcement (`enforce.ts`), JWT session tokens, Nodemailer SMTP, Razorpay payments, Expo push dispatcher.

### 2. The Frontend Web Experiences
- **Customer Dining Experience** (`/r/[slug]`): Zero-install QR dining menu, table ordering, dietary toggles, bill requests, table games.
- **Restaurant Team Dashboard** (`/team`): Live order display board, menu editor, staff management, sales & dish analytics.
- **Super Admin Portal** (`/team`): Multi-tenant management, feature toggles, maintenance switch, SaaS billing.
- **Public & Marketing Pages**: Landing page (`/`), Pricing catalog (`/plans`), Registration wizard (`/apply`), Sign-in (`/login`).

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

---

## Build & Test

```bash
# Typecheck
pnpm run typecheck

# Lint
pnpm run lint

# Production build
pnpm run build
```

---

## Deployment

Pushes to the `main` branch automatically deploy to Vercel at [https://as-426-studios-2026.vercel.app](https://as-426-studios-2026.vercel.app).
Ensure all required environment variables listed in `.env.example` are configured in your Vercel Project Settings.
