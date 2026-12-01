# VoteCam — Admin Dashboard (`election`)

The web console election administrators use to run **VoteCam**, a civic-information platform for elections in Cameroon. Everything citizens see in the mobile app — polling centres, candidates, election dates, guides, announcements — is created here, and incident reports filed from the app are reviewed and resolved here.

| | |
| --- | --- |
| Stack | React 19 · Vite 6 · Tailwind CSS 4 · React Router 7 |
| Backend | [`votecam/backend`](https://github.com/votecam/backend) — `https://api.votecam.org/api` |
| Mobile app | [`votecam/mobile`](https://github.com/votecam/mobile) |
| Languages | English / French (runtime page translation) |
| Hosting | Static build; `public/_redirects` is set up for Netlify-style SPA routing |

---

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Routes](#routes)
- [Authentication and roles](#authentication-and-roles)
- [API usage](#api-usage)
- [Translation](#translation)
- [Bulk centre upload](#bulk-centre-upload)
- [Building and deploying](#building-and-deploying)
- [Known issues](#known-issues)

---

## Features

| Section | What administrators do |
| --- | --- |
| **Dashboard** | Summary stat cards, candidates list, recent-activity feed |
| **Analytics** | Candidates by party and by position, centres by region |
| **Polling centres** | Register one centre, bulk-upload from Excel, search / edit / view / delete. Addresses are geocoded by the API so centres appear on the mobile map. |
| **Candidates** | Register with photo, party (from the API's party list) and election type; edit, view, delete |
| **Election settings** | One entry per election (year, category, date, background image) — drives the countdown cards in the app |
| **Guides** | Upload PDF / Word / Excel / PowerPoint documents citizens can read in the app |
| **Notifications** | Write an announcement; the API stores it and sends a push notification to every app install |
| **Incident reports** | Filter and search citizen reports, view evidence (images, audio, video), change status (`pending` → `investigating` → `resolved` / `dismissed`) and priority; the timeline records each change |
| **Feedback** | App ratings and comments, average rating, export to PDF (`jspdf` + `html2canvas`) |
| **Users** | Registered citizens from the mobile app, with filters |
| **Administrators** | Create admins, list them, edit, enable / disable |
| **Profile** | Own details and password change |

## Getting started

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone https://github.com/votecam/election.git
cd election
npm install
npm run dev            # http://localhost:5173
```

By default the dashboard talks to the production API. To work against a local backend (`votecam/backend`, `npm run dev`, port 3000), set:

```bash
# .env.local  (not committed; overrides .env)
VITE_API_URL=http://localhost:3000/api
```

The backend's CORS reflects any origin, so no proxy is needed.

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve `dist/` locally to check a build |
| `npm run lint` | Currently a no-op (`eslint.config.js.disabled`) |

### Logging in

Use an administrator account from the backend's `users` collection. A new admin can be created from **Administrators** by an existing one, or by calling `POST /api/user/register` and verifying the emailed OTP (see the backend README).

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `https://api.votecam.org/api` | API base URL, **including** `/api` |

`VITE_` variables are baked into the bundle at build time — never put secrets in them.

> Uploaded files are **not** derived from `VITE_API_URL`: guide downloads (`ManageGuide.jsx`) and incident evidence (`ViewReportModal.jsx`) hard-code `https://api.votecam.org`. Against a local backend, data loads locally but files still come from production.

## Project structure

```
src/
├── main.jsx, App.jsx              # Router + providers
├── index.css                      # Tailwind entry + global styles
├── context/
│   ├── AuthContext.jsx            # login / logout, user + token in localStorage, role helpers
│   └── LanguageContext.jsx
├── services/
│   ├── apiService.js              # Axios instance (base URL, Bearer token, 401 handling) + grouped API calls
│   └── mockUserService.js         # Old mock, unused
├── components/
│   ├── common/                    # Alert, HomeRedirect (role-based landing page)
│   └── app/
│       ├── auth/                  # Login, forgot password, OTP, reset
│       ├── dashboard/             # Layout (Sidebar, Navbar, Footer), Dashboard, StatsCard, RecentActivity
│       ├── analytics/  centres/  candidates/  settings/  guides/
│       ├── notifications/  feedback/  users/  administrator/  profile/
│       ├── reports/               # Incident reports: table, filters, stats, view / manage modals
│       └── translator.js          # Runtime English ↔ French translation
public/
├── _redirects                     # SPA fallback: /* → /index.html 200
├── csv_template/                  # Excel template for bulk centre upload
└── images/                        # Logos, flags
```

## Routes

| Path | Screen |
| --- | --- |
| `/login`, `/ForgotPassword`, `/EmailConfirmation`, `/EnterOtp`, `/ResetPassword`, `/password-reset-success` | Auth flow (public) |
| `/app` | Redirects by role (`HomeRedirect`) |
| `/app/dashboard`, `/app/analytics` | Overview |
| `/app/centres/register` · `/upload` · `/manage-polling` | Polling centres |
| `/app/candidates/register` · `/manage` | Candidates |
| `/app/settings` · `/app/settings/manage` | Election settings |
| `/app/guides/upload` · `/manage` | Guides |
| `/app/notifications/create` · `/all` | Announcements |
| `/app/reports/all` · `/manage` | Incident reports |
| `/app/feedback`, `/app/users` | Feedback, citizens |
| `/app/administrator`, `/app/administrators/all` | Create / manage admins |
| `/app/profile` | Own profile |

Everything under `/app` is wrapped in `Layout`, which sends users without a token back to `/login`.

## Authentication and roles

1. `POST /user/login` returns `{ token, user }`; both are stored in `localStorage` (`token`, `user`).
2. The Axios instance in `apiService.js` adds `Authorization: Bearer <token>` to every request. A `401` clears `token` and `user` from storage (the redirect line is commented out); `Layout` then sends the user to `/login` on the next navigation.
3. `AuthContext` exposes `isAdmin()`, `isSuperAdmin()` and `hasPermission(feature)`. In practice:
   - `HomeRedirect` sends users for whom `isAdmin()` is true to `/app/dashboard`, and everyone else to `/app/reports/all`.
   - `Sidebar.jsx` shows most menu sections only when `isAdmin()` is true.
   - `hasPermission()` encodes a different rule (super admin: everything; admin: incident reports only) but the sidebar does not use it.

   The two rules disagree about which role is the restricted one — decide which is intended before changing either (see Known issues).

The backend is the real gate: every write endpoint checks the token and role server-side, so hiding a menu item is only a convenience.

## API usage

All calls go through `src/services/apiService.js`. Main endpoints (relative to `VITE_API_URL`):

| Area | Endpoints |
| --- | --- |
| Auth | `POST /user/login`, `/user/register`, `/user/verify-otp`, `/user/resend-otp`, `/user/forgot-password`, `/user/reset-password`, `PUT /user/update-password` |
| Admins | `GET /user/admins`, `PUT /user/admins/:id`, `PATCH /user/admins/:id/toggle-status`, `GET /user/by-email/:email` |
| Centres | `POST /centre/register-centre`, `POST /centre/upload-centre-bulk`, `GET /centre/get-all-centres`, `PUT /centre/update-centre/:id`, `DELETE /centre/delete-centre/:id` |
| Candidates / parties | `POST /candidate/register-candidate`, `GET /candidate/get-all-candidates`, `DELETE /candidate/delete-candidate/:id`, `GET /party/get-parties`, `GET /party/get-party/:id` |
| Settings | `POST /setting/add-setting`, `GET /setting/get-all-settings`, `GET /setting/get-setting/:id`, `PUT /setting/update-setting/:id`, `DELETE /setting/delete-setting/:id` |
| Guides | `POST /guide/add-guide`, `GET /guide/get-guides`, `DELETE /guide/delete-guide/:id` |
| Notifications | `POST /notification/add-notification`, `GET /notification/get-all-notifications`, `DELETE /notification/delete-notification/:id` |
| Incidents | `GET /incidents/admin/all`, `GET /incidents/:id`, `PUT /incidents/:id`, `PUT /incidents/:id/status` |
| Other | `GET /feedback/get-all-feedback`, `GET /auth/admin/citizens`, `GET /analytics/*`, `GET /activities` |

Full request/response shapes: backend README or `https://api.votecam.org/api-docs`.

## Translation

The dashboard does not use translation files. `components/app/translator.js` translates the rendered page text at runtime between English and French through the public Google Translate endpoint, triggered from the language selector in the navbar. `i18next` and `react-i18next` are installed but not wired up (`src/i18n.js` is empty).

Because translation is machine-generated at runtime, check French wording for official terms (election categories, incident types) and exclude them from translation if needed.

## Bulk centre upload

1. **Centres → Upload** offers the template `public/csv_template/list_of_centre_registration_centre.xlsx` for download.
2. Fill one row per polling centre. Required columns: `region`, `department`, `municipalities`, `contact_number`. Optional: `subdivision`, `description`, `responsible`, `accessibility`, `wait_time`, opening times, and `latitude` / `longitude` (when present, geocoding is skipped).
3. Upload the `.xlsx` / `.xls` (≤ 5 MB). The API returns the number of centres created and a per-row error list, which the page displays.

## Building and deploying

```bash
npm ci
VITE_API_URL=https://api.votecam.org/api npm run build
```

Deploy the `dist/` folder to any static host.

- **Netlify:** build command `npm run build`, publish directory `dist`; `public/_redirects` already handles client-side routes.
- **nginx / CloudPanel:** serve `dist/` and add `try_files $uri /index.html;` so deep links such as `/app/reports/all` don't 404.

## Known issues

1. **Role names don't match the backend.** The API stores and returns roles as `SUPER_ADMIN` / `ADMIN`, but `AuthContext` checks for `super_admin`, `admin`, `Admin`, `Super Admin` or `superadmin`. Against the backend as committed, `isAdmin()` and `isSuperAdmin()` both return `false`, so every user lands on Incident Reports with most of the sidebar hidden. Compare roles case-insensitively, and settle which role is the limited one (see [Authentication and roles](#authentication-and-roles)).
2. **Calls to endpoints the backend doesn't have:** `GET /centre/centres`, `GET /polling/stations`, `GET/PUT /user/profile` and `POST /user/logout` in `apiService.js` and the Users page. These return 404; remove them or add the routes.
3. **Leftover debug logging** — the API URL, user role and permission checks are printed to the browser console (`apiService.js`, `Sidebar.jsx`).
4. **Linting is disabled** (`eslint.config.js.disabled`, `npm run lint` only echoes).
5. **The API host is hard-coded** for guide and evidence files (see [Environment variables](#environment-variables)).
6. **`.env` is committed.** It only holds the public API URL today; keep it that way, and put anything environment-specific in `.env.local`.
7. **No tests**, and the README you are reading replaced the default Vite template text.
