# LearnMate — Frontend

Course-enrollment platform UI: Next.js 16 (App Router) + TypeScript + Tailwind CSS, with role-based dashboards for students, instructors, and admins, live course search/filtering, Stripe checkout, Sonner toasts, custom confirmation dialogs, and a light/dark theme toggle.

> Companion to the Express/MongoDB backend in `../assessment-task-server`. For the whole-project overview (problem, roles, deployment, design decisions), see the root `../README.md`.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4, shadcn-style components (CVA + Radix primitives: Slot, Select, AlertDialog) |
| Forms & validation | React Hook Form + Zod (client mirrors server validation) |
| Payments UI | Stripe.js + React Stripe Elements (`@stripe/stripe-js`) |
| Toasts | Sonner (theme-synced, rich colors) |
| Theming | next-themes (class-based dark mode, system-aware, persisted) |
| Icons | Lucide |

---

## Prerequisites

- **Node.js ≥ 20.9** and npm
- The **backend running** (locally on `http://localhost:5000` or deployed) — see `../assessment-task-server/README.md`

---

## Run locally

```bash
cd assessment-task-client

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
#    then edit .env.local — NEXT_PUBLIC_API_URL must point at the backend

# 3. Start the dev server
npm run dev
#    → http://localhost:3000
```

Useful first run: open <http://localhost:3000>, browse courses (search-as-you-type), then sign in with a seeded demo account (below) and try the dashboards and checkout.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Dev server with Turbopack + hot reload |
| `npm run build` | Production build (type-checks everything) |
| `npm start` | Serve the production build |
| `npx tsc --noEmit` | Type-check only |

### Demo accounts (after running the backend seed)

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@learnmate.dev | Admin123! |
| Instructor | instructor@learnmate.dev | Teach123! |
| Student | student@learnmate.dev | Learn123! |

The sign-in page also has one-click demo buttons that fill these credentials in.

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | ✅ | Backend base URL, no trailing slash. Local: `http://localhost:5000`. Production: your backend's Vercel URL (e.g. `https://learnmate-api.vercel.app`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | ➖ | Google OAuth client id — enables the “Continue with Google” button; must match the backend's `GOOGLE_CLIENT_ID` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ➖ | Stripe publishable test key (`pk_test_…`). Without it, checkout runs in the clearly-labelled demo-payment mode |

> `NEXT_PUBLIC_*` values are inlined at **build time** — after changing them (especially on Vercel), redeploy the frontend.

---

## Project structure (`src/` layout)

```
assessment-task-client/
├── src/
│   ├── app/                  # App Router pages & layouts
│   │   ├── page.tsx          # Home (hero, stats, featured courses)
│   │   ├── icon.svg          # Favicon (served at /icon.svg)
│   │   ├── globals.css       # Tailwind v4 theme, dark variant, animations
│   │   ├── signin/ · signup/ # Auth pages (email/password + Google)
│   │   ├── courses/          # Course list (search · filter · sort · paginate) + [id] details
│   │   ├── checkout/         # Stripe Elements checkout (demo mode fallback)
│   │   ├── dashboard/
│   │   │   ├── layout.tsx    # Role-aware dashboard shell + guard
│   │   │   ├── student/      # Overview + My Enrollments (history, pay, cancel)
│   │   │   ├── instructor/   # Overview · My Courses · Add course · Edit course · Enrolled Students
│   │   │   └── admin/        # Overview · All Users · All Payments · All Courses
│   │   └── layout.tsx        # ThemeProvider + AuthProvider + Navbar/Footer + Toaster
│   ├── components/
│   │   ├── ui/               # shadcn-style primitives: button, input, card, badge, select, alert-dialog
│   │   ├── common/           # states (loading/empty/error), chart, stat-card, pagination, toaster, confirm-dialog
│   │   ├── layout/           # navbar, footer, dashboard-shell, theme-toggle
│   │   ├── courses/          # course-card, course-form (shared add/edit)
│   │   ├── enrollments/      # enrollment-row (+ status badges)
│   │   └── auth/             # auth-guard, google-button
│   ├── lib/
│   │   ├── api.ts            # Typed API client (attaches JWT, query building)
│   │   ├── auth-context.tsx  # Auth state (login/register/Google/logout)
│   │   ├── types.ts · constants.ts · utils.ts
│   │   └── use-dashboard-stats.ts
│   └── proxy.ts              # Route protection (Next 16 proxy convention)
├── next.config.ts · postcss.config.mjs · tsconfig.json (@/* → ./src/*)
├── components.json           # shadcn registry config
└── vercel.json
```

Reusable components are favored throughout: dashboards share `StatCard`/`BarChart`, listings share `CourseCard`, add/edit course share `CourseForm`, and all feedback goes through Sonner toasts / the custom `ConfirmDialog` (no native `alert`/`confirm` anywhere).

---

## Pages & access

| Page | Route | Access |
| --- | --- | --- |
| Home | `/` | Public |
| Sign in / Sign up | `/signin` · `/signup` | Public (redirects back to the intended page after login) |
| Course list | `/courses` | Public — **search-as-you-type** (400 ms debounce) + category/level/price filters, sorting, pagination, all server-side via URL params |
| Course details | `/courses/[id]` | Public — enroll box adapts to role/owned/already-enrolled/full |
| Checkout | `/checkout?enrollmentId=…` | Student only |
| Student dashboard | `/dashboard/student` · `/dashboard/student/enrollments` | Student |
| Instructor dashboard | `/dashboard/instructor` · `/dashboard/instructor/courses` · `…/courses/new` · `…/[id]/edit` · `…/students` | Instructor |
| Admin dashboard | `/dashboard/admin` · `/dashboard/admin/users` · `/dashboard/admin/payments` · `/dashboard/admin/courses` | Admin |

### Route protection (defense in depth)

1. **`src/proxy.ts`** (Next 16 proxy) checks the mirror `auth_token` cookie and redirects anonymous visitors from `/dashboard/*` and `/checkout` to `/signin?redirect=<intended page>` — reloading a private route on the live site never breaks.
2. **`AuthGuard` + dashboard layout** enforce the role per segment client-side (wrong role → your own dashboard).
3. **The backend** is the real security boundary: every private API verifies the JWT and role/ownership server-side.

### Token storage

The JWT lives in `localStorage` (`learnmate_token`) with the cached user profile, sent as `Authorization: Bearer …`; the readable `auth_token` cookie exists only for the proxy redirect above. See the root `../README.md` (“Where the token is stored — and why”) for the full rationale and trade-offs.

### Theming & feedback

- **Dark mode:** sun/moon toggle in the navbar (system default, persisted). The whole UI — including the Radix select/dialog, status badges, Google button, and Stripe card field — has dark variants via Tailwind's class-based `dark:` strategy.
- **Toasts:** Sonner, theme-synced (`src/components/common/toaster.tsx`), used for login/enroll/save/delete/approve/block/payment feedback.
- **Confirmations:** custom Radix `ConfirmDialog` for destructive actions (delete course, cancel enrollment, block user, …).

---

## Course flow (what a student experiences)

Browse → open a course → curriculum/seats/price → **Enroll** → (paid course) checkout with Stripe test card `4242 4242 4242 4242` → server verifies the PaymentIntent → enrollment shows **Paid** → instructor **approves** it from their dashboard → **Completed** when finished. Free courses skip payment and activate instantly. Progress, payment status, and history live under *Dashboard → My Enrollments*.

---

## Deploy on Vercel

1. Import the repo with **Root Directory: `assessment-task-client`**.
2. Set env vars: `NEXT_PUBLIC_API_URL` (backend deployment URL), `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
3. Deploy, then add the deployed origin as an authorized JavaScript origin in Google Cloud Console (for Google sign-in).
4. Reload-safety is built in: private routes are client-guarded + proxied, so deep links like `/dashboard/admin/users` work after a hard refresh.

---

## Troubleshooting

- **Blank data / network errors everywhere** — `NEXT_PUBLIC_API_URL` is wrong or the backend is down. It is baked in at build time: fix it and redeploy (or restart `next dev`).
- **“Google sign-in is not configured” note on the auth pages** — set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` here **and** `GOOGLE_CLIENT_ID` on the backend to the same OAuth client id.
- **Checkout shows “Demo payment mode”** — no Stripe keys are configured; add `STRIPE_SECRET_KEY` (backend) + `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (frontend) for real sandbox payments.
- **Stuck on the wrong dashboard after login** — you used an account of a different role; sign out (navbar) and use the matching demo account. Role access is also enforced by the backend API, so mismatched calls return 403.
- **`next` version warnings** — this project targets Next.js 16 (`proxy.ts` instead of `middleware.ts`, Turbopack builds); don't downgrade without also reverting those conventions.
