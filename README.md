<div align="center">

<img src="public/favicon.svg" alt="INFNOVA logo" width="72" height="72" />

# INFNOVA — Applicant Management Dashboard

**An internship applicant management dashboard built for the INFNOVA Technologies Frontend Internship practical challenge.**

Sign in as an administrator, browse a paginated applicant list with search / filtering / sorting, inspect applicant details, update statuses and internal notes, and review summary statistics — with first-class loading, empty, error, and expired-session states. Mobile-first and fully responsive.

[![React](https://img.shields.io/badge/React_19-20232a?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![React Router](https://img.shields.io/badge/React_Router_v7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)](https://reactrouter.com)

**[Live Demo](https://infnova-applicant-dashboard.vercel.app/)** · **[API Docs](https://infnova-intern.vercel.app/api/docs)** · **[Architecture](#-architecture)** · **[Screenshots](#-screenshots)**

</div>

---

## ✨ Features

| | Feature | Details |
|---|---|---|
| 🔐 | **Authentication** | Bearer-token login/logout, session persisted across refreshes, protected routes that remember your intended destination |
| ⏳ | **Expired-session handling** | Two independent layers — a client-side timer that fires the moment the one-hour token elapses, and a global `401` interceptor — both land on the login screen with a clear "session expired" notice |
| 📋 | **Applicant list** | Server-side pagination, debounced search (name/email), filters for status · track · country · experience level, sortable columns — **all state lives in the URL**, so every view is shareable and back-button-safe |
| 👤 | **Applicant detail** | Full profile with skills, links, and motivation; one-tap status updates with instant cache sync; internal notes editor with character counter |
| 📊 | **Summary statistics** | Stat tiles and distribution bars (by status, by track) that deep-link into pre-filtered list views |
| 🎭 | **Every UI state** | Skeleton loading, empty, error-with-retry, not-found, and expired-session — demo them live with `?delay=2000` and `?simulateError=true` |
| 📱 | **Mobile-first** | Card list + slide-over drawer nav on phones; sortable table + fixed sidebar on desktop, with columns that progressively appear at `md` / `lg` / `xl` |
| ♿ | **Accessible** | Semantic tables, `aria-sort`, live regions for async status, focus-visible rings, labelled controls throughout |

---

## 📸 Screenshots

### Desktop

| Dashboard | Applicant list |
|---|---|
| ![Dashboard with stat tiles and distribution bars](docs/screenshots/dashboard-desktop.png) | ![Sortable, filterable applicant table](docs/screenshots/applicants-desktop.png) |

| Applicant detail | Error state (`?simulateError=true`) |
|---|---|
| ![Applicant detail with status updater and notes](docs/screenshots/detail-desktop.png) | ![Error state with retry](docs/screenshots/applicants-error.png) |

### Mobile

| Dashboard | Applicants | Expired session |
|---|---|---|
| ![Mobile dashboard](docs/screenshots/dashboard-mobile.png) | ![Mobile card list](docs/screenshots/applicants-mobile.png) | ![Expired-session notice](docs/screenshots/session-expired-mobile.png) |

---

## 🚀 Getting started

Requires **Node.js 20+**.

```bash
git clone https://github.com/Hayredin950/infnova-applicant-dashboard.git
cd infnova-applicant-dashboard
npm install
npm run dev        # → http://localhost:5173
```

Sign in with the credentials provided in the challenge brief.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) + production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

**Configuration (optional):** copy `.env.example` to `.env` to point at a different API host. Without it, the app talks to the challenge API directly.

**Deployment:** zero-config on Vercel — `vercel.json` already contains the SPA rewrite so deep links like `/applicants/app_001` survive a refresh.

---

## 🛠️ Technology choices — and why

| Choice | Why |
|---|---|
| **React 19 + TypeScript (Vite)** | The challenge asks for React/TS. Vite gives instant HMR and a fast zero-config build. A full framework (Next.js) would add server-rendering machinery this purely client-side, token-authenticated dashboard doesn't benefit from. |
| **TanStack Query** | Server state is fundamentally different from UI state. Query provides caching, request cancellation, retries, `isPending`/`isError` flags, and post-mutation invalidation — mapping 1:1 onto the required loading/error/empty states with far less code than hand-rolled `useEffect` fetching. |
| **React Router v7** | Protected-route composition via `<Outlet/>`, plus `useSearchParams` as the backbone of URL-driven filter state. |
| **Tailwind CSS v4** | Mobile-first utilities keep responsive behaviour visible in the markup itself (`sm:` / `lg:`), with a design-token layer (`@theme`) for the brand palette. No runtime CSS-in-JS cost. |
| **lucide-react** | Lightweight, tree-shakeable icons. |
| **No form library** | The only form is a two-field login; controlled inputs + a few lines of validation beat adding react-hook-form. I'd reach for one the moment a multi-field form appeared. |

---

## 🏗️ Architecture

```
src/
├── lib/            # framework-agnostic core
│   ├── types.ts    #   domain types mirroring the OpenAPI schema
│   ├── api.ts      #   fetch client: bearer token, typed ApiError, 401 broadcast
│   └── format.ts   #   labels, date formatting, status colour tokens
├── auth/           # session domain
│   ├── AuthContext.tsx      # login/logout, localStorage persistence, expiry timer
│   ├── ProtectedRoute.tsx   # route guard, preserves intended destination
│   └── session-storage.ts   # storage read/write/validate
├── hooks/
│   ├── queries.ts             # every TanStack query/mutation + cache keys
│   ├── useApplicantFilters.ts # URL ⟷ filter-state mapping
│   └── useDebouncedValue.ts
├── components/
│   ├── layout/AppLayout.tsx # responsive shell: sidebar (desktop) / drawer (mobile)
│   └── ui/                  # StatusBadge, Pagination, ErrorState, EmptyState, Spinner
└── pages/          # one file per route: Login, Dashboard, Applicants, ApplicantDetail
```

### Key decisions

- **The URL is the source of truth for list state.** Page, search, filters, and sort all live in query parameters (`/applicants?status=pending&sortBy=fullName`). Views are shareable, refresh-safe, and the back button just works. Dashboard tiles deep-link into pre-filtered views.
- **Search is debounced (350 ms)** with local input state, so typing never drops a keystroke, while the committed value still round-trips through the URL.
- **Expired sessions are handled in two layers.** A timer expires the session exactly when the token's hour is up; independently, any `401` from a protected request broadcasts a session-expiry event from the API layer. Both paths clear the query cache and show the login screen with an explanatory notice — covering early server-side revocation too.
- **Mutations keep the cache honest.** A status update writes the server's response into the detail view and every cached list page immediately, then invalidates lists and the dashboard summary so ordering and counts refresh in the background.
- **Demonstrable UI states.** The API's demo parameters pass straight through the list URL: `/applicants?delay=2000` shows the skeleton loading state, `/applicants?simulateError=true` shows the error state with retry, an unknown id shows not-found, and a no-match search shows the empty state.

---

## 🤔 Assumptions

- The token cannot be refreshed (no refresh endpoint), so expiry always transitions to the login screen with a notice.
- `expiresIn` from the login response (3600 s) is authoritative; the client stores an absolute `expiresAt` and treats the server's 401 as a fallback.
- The status `PATCH` response is the canonical post-update record, so it's written directly into the caches.
- Reference data (tracks, statuses, countries, experience levels) changes rarely → cached for five minutes.
- Notes (`PATCH /applicants/:id/notes`) are a bonus API surface — included to demonstrate mutation handling beyond a single button.
- Admin-only tool behind a login → no SSR/SEO work needed.

## 🔭 What I'd improve with more time

- **Tests** — Vitest + Testing Library for the filter/URL mapping and auth logic; a Playwright happy-path suite (login → filter → update status → logout).
- **Optimistic status updates with rollback** — the UI currently waits for the server (simple and safe); an optimistic write would feel instant.
- **Toast notifications** for mutation success/failure instead of inline text.
- **Dark mode** — the colour system is already token-based, so it's mostly a `dark:` variant pass.
- **Deeper accessibility audit** — screen-reader pass and keyboard-trap testing on the mobile drawer.
- **Virtualised or infinite list** as an alternative to numbered pagination on mobile.

---

<div align="center">

## 👋 About me

**Hayredin Mohammed** — Frontend Developer

[![Portfolio](https://img.shields.io/badge/Portfolio-hayredin.vercel.app-4f46e5?style=for-the-badge&logo=vercel&logoColor=white)](https://hayredin.vercel.app/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Hayredin_Mohammed-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hayredin-mohammed)
[![GitHub](https://img.shields.io/badge/GitHub-Hayredin950-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Hayredin950)
[![Email](https://img.shields.io/badge/Email-hayredin.950@gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:hayredin.950@gmail.com)

<sub>Built for the INFNOVA Technologies Frontend Internship Challenge · Addis Ababa, Ethiopia · 2026</sub>

</div>
