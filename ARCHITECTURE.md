# Table Secret Web Platform — Architecture & Codebase Map

> **Sister Project**: [Table Secret Mobile App](../Table%20secret) (Expo / React Native for iOS & Android)  
> **Production URL**: [https://as-426-studios-2026.vercel.app](https://as-426-studios-2026.vercel.app)

---

## 1. System Overview & Project Separation

Table Secret consists of two dedicated repositories:

```
Projects/
├── Table secret/             # Native Mobile App (Expo / React Native)
│   ├── src/app/              # Mobile screens (Manager & Waiter portals)
│   ├── src/components/       # Mobile UI components
│   └── src/lib/              # Mobile API client & storage
│
└── as-426-studios/           # Web Platform & Backend API (Next.js 16)
    ├── BACKEND (Server)      # API routes, Database, Auth, Mail, Razorpay, Push
    └── FRONTEND (Client)     # Customer dining menu, Team dashboard, Super Admin
```

The Mobile App and the Web App share the exact same backend API and database. Any dish edited, order placed, or bill requested updates both clients in real time.

---

## 2. Website: Backend Architecture

The backend lives in `app/api/`, `db/`, `drizzle/`, and `lib/`. It is completely decoupled from the UI and exposes standard REST JSON endpoints.

```
as-426-studios/ (BACKEND)
├── db/                       # Database Layer (Drizzle ORM)
│   ├── schema.ts             # Table definitions (restaurants, dishes, orders, users, plans...)
│   └── store.ts              # DB connection pooling (MySQL / SQLite) & query methods
│
├── drizzle/                  # Database migration files
│
├── lib/                      # Core Server Services & Business Logic
│   ├── enforce.ts            # RBAC permissions & session validation middleware
│   ├── tokens.ts             # Cryptographic JWT session tokens
│   ├── mail.ts               # Nodemailer SMTP delivery (codes, approvals, receipts)
│   ├── razorpay.ts           # Razorpay client (dynamic UPI QR & checkout links)
│   ├── push.ts               # Expo push notification dispatcher for staff phones
│   ├── app-controls.ts       # Super Admin feature gate evaluation
│   ├── help-kb.ts            # Mira AI knowledge base repository
│   └── login-id.ts           # Username & restaurant code normalization
│
└── app/api/                  # REST API Route Controllers
    ├── auth/                 # Sign-in, session check (/api/auth/me), logout, password reset
    ├── restaurants/          # Restaurant creation, settings, active state, public directory
    ├── menu/                 # Dish catalog, price updates, secret dish visibility, sold-out toggles
    ├── orders/               # Order placement, lifecycle state machine (new -> preparing -> done -> delivered/cancelled)
    ├── order-status/         # Guest live order tracking
    ├── payments/             # Razorpay checkout, UPI QR generator, webhooks, verification
    ├── service-requests/     # Table buzzer (Call waiter, Request bill)
    ├── waiters/              # Waiter provisioning, credentials, active/suspended status
    ├── managers/             # Manager proposals & access approval
    ├── dish-insights/        # AI & heuristic dish analytics (high performers, zero sales)
    ├── dish-performance/     # Dish popularity, revenue, sales metrics
    ├── dish-ratings/         # Customer feedback & reviews
    ├── sales/                # Daily, monthly, and custom range sales reporting
    ├── help/                 # Mira AI dynamic chatbot endpoint
    ├── support/              # Human support ticket submission & responses
    ├── push-tokens/          # Registration of staff mobile device push tokens
    ├── app-config/           # Combined feature flags delivered to mobile and web clients
    ├── app-controls/         # Super Admin remote control & maintenance mode switches
    └── email/                # 6-digit email verification token dispatch & proof
```

### Key Backend Data Flows:
1. **Authentication**: `POST /api/auth/login` accepts `{ username, restaurant, password }` or full email. Returns an HTTP cookie or Bearer session token verified by `lib/enforce.ts`.
2. **Order Lifecycle**: Guest submits order via `POST /api/orders` -> Broadcasted to staff via adaptive poller (`lib/poller.ts`) and Expo push notifications (`lib/push.ts`) -> Waiter/Manager transitions state via `PATCH /api/orders`.
3. **Payments**: `POST /api/payments/checkout` creates a Razorpay dynamic UPI QR or hosted checkout session. Status is confirmed through `GET /api/payments/status` or webhook `POST /api/payments/webhook`.

---

## 3. Website: Frontend Architecture

The frontend consists of three distinct web experiences rendered with Next.js App Router, Tailwind CSS, and Radix UI:

```
as-426-studios/ (FRONTEND)
├── Customer Web App          # Guest mobile web experience (No app install required)
│   ├── app/r/[slug]/         # Interactive digital menu & ordering by table
│   ├── app/r/[slug]/review/  # Post-meal dish review & rating
│   ├── app/menu-view.tsx     # Filterable menu catalogue (Veg only, categories, search)
│   ├── app/cart.tsx          # Sliding dining cart & bill preview
│   ├── app/taste-quiz.tsx    # "Find my flavour" 4-question dish recommender
│   └── app/table-games.tsx   # Tic-tac-toe, food trivia, memory match for the table
│
├── Team Dashboard            # Restaurant management & staff portal
│   ├── app/team/page.tsx     # Manager dashboard shell & tab controller
│   ├── app/team/team.tsx     # Menu manager (drag/edit dishes, photos, prices)
│   ├── app/team/orders-board.tsx     # Kitchen display system (New, Preparing, Done)
│   ├── app/team/waiter-workspace.tsx # Waiter quick-terminal & table caller
│   ├── app/team/service-requests.tsx # Live service requests ("Call waiter", "Bill")
│   ├── app/team/waiters.tsx          # Staff account generator
│   ├── app/team/billing.tsx          # Subscription plan selector & invoice history
│   ├── app/team/dish-insights.tsx    # Unsold dishes, profit leaders, trends
│   └── app/team/help-chat.tsx        # Floating Mira assistant chat drawer
│
├── Super Admin Portal        # Multi-tenant SaaS administration
│   ├── app/team/saas-admin.tsx       # Super Admin root hub
│   ├── app/team/super-admin-overview.tsx # Global stats & restaurant registry
│   ├── app/team/app-controls.tsx     # Remote app toggles, push broadcaster, maintenance
│   ├── app/team/onboard.tsx          # Manual restaurant onboarder
│   ├── app/team/people.tsx           # All registered users across restaurants
│   ├── app/team/plan-catalog.tsx     # SaaS pricing & trial length editor
│   └── app/team/queries.tsx          # Customer support queries inbox
│
├── Public & Marketing Pages
│   ├── app/page.tsx          # Public restaurant directory & landing page
│   ├── app/plans/            # Pricing tiers with savings calculator
│   ├── app/apply/            # Self-serve restaurant onboarding wizard
│   ├── app/login/            # Web authentication portal
│   ├── app/forgot-password/  # Password recovery flow
│   └── app/guest/            # One-week instant sandbox demo
│
└── Shared UI Components
    ├── components/ui/        # Reusable primitives (button, dialog, switch, dropdown...)
    └── app/globals.css       # Design tokens, theme variables, responsive CSS rules
```

---

## 4. How to Deploy

### Deploying the Website & Backend (Vercel)
The website and backend deploy together as a unified Next.js project on Vercel:
1. Connect repository `jamanrao-beep/as-426-studios` to [Vercel](https://vercel.com).
2. Set Environment Variables:
   - `SESSION_SECRET`: Random 48-byte string.
   - `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`: Production database.
   - `MAIL_USER`, `MAIL_PASS`: Gmail credentials for verification & welcome emails.
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`: Razorpay live credentials.
3. Every commit pushed to `main` deploys automatically to `https://as-426-studios-2026.vercel.app`.

### Deploying the Mobile App (EAS)
1. In `Projects/Table secret`:
   ```bash
   npx eas-cli login
   eas build --platform all
   ```
2. The app communicates with the deployed backend via `EXPO_PUBLIC_API_URL`.
