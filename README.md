# Stayfolio — Airbnb Clone (In Progress)

## Overview
Full-stack Airbnb-style booking platform. Editorial/travel-magazine design identity (not a generic AI template).

**Stack**: React + Vite + TS + Tailwind + Framer Motion + React Query (frontend) · Node + Express + MongoDB + JWT + Cloudinary (backend)

**Design system**: Fraunces (display) + Inter (body) + IBM Plex Mono (labels). Palette: parchment `#F1ECE1`, clay `#E4D8C8`, pine `#1F3B33`, amber `#C1622D`, teal `#2F5D55`, ink `#22201C`.

## Completed
- [x] Backend: all models (User, Listing, Booking, Review, Notification, Message)
- [x] Backend: full auth (register/login/refresh/verify email/forgot+reset password/update password)
- [x] Backend: listings CRUD + search/filter/sort/pagination + availability check + image upload
- [x] Backend: bookings full lifecycle (request/confirm/reject/cancel/complete)
- [x] Backend: reviews with auto rating aggregation, host replies, flagging
- [x] Backend: notifications, messaging (conversations)
- [x] Backend: admin (dashboard stats, user/listing/review moderation)
- [x] Backend: security (helmet, rate limiting, sanitize, bcrypt), error handling, seed data
- [x] Frontend: Vite/TS/Tailwind config, design tokens, API client w/ token refresh, auth context, types, listing service, Nav component
- [x] Frontend: fixed missing `@` path alias in `vite.config.ts` (was declared in `tsconfig.json` only — every existing `@/...` import would have failed at runtime)
- [x] Frontend: `Footer` component (matches Nav's editorial/mono system)
- [x] Frontend: `src/pages/Home.tsx` — full editorial landing page: full-bleed hero, ticket-stub search card (destination/dates/party), curated destinations strip (Florence/Kyoto/Cape Town/SF with airport-code tags), "Editors' selection" featured-stays grid wired to `listingService.getAll` via React Query (with loading + empty states), trust/dispatch section, host CTA banner
- [x] Frontend: `src/App.tsx` wired with `react-router-dom` routes inside a shared `Nav` + `Footer` layout; `ProtectedRoute` applied to role-gated routes (trips, wishlist, host dashboard, admin). Routes not yet built use a `ComingSoon` placeholder so navigation never 404s or crashes.
- [x] Frontend: `src/components/ListingCard.tsx` extracted from Home's featured-stays grid so Search (and later, dashboards/wishlist) share one card implementation instead of duplicating markup
- [x] Frontend: `src/pages/Search.tsx` — URL-driven filters via `useSearchParams` (price range, guests, property type, instant book, sort), React Query fetch against `listingService.getAll`, sticky filter bar (mobile collapses into a toggle), loading/empty states, pagination. Wired into `/search`, replacing its `ComingSoon` placeholder.
- [x] Frontend: `src/services/bookings.ts` — full booking lifecycle client (create/getMine/getHostBookings/confirm/reject/cancel), matching `bookingRoutes.js` 1:1
- [x] Frontend: added `checkAvailability` and `getReviews` to `src/services/listings.ts` (both existed server-side but weren't exposed on the frontend yet)
- [x] Frontend: `src/types/index.ts` extended with `houseRules`/`cancellationPolicy` on `Listing` and a richer `host` union for the populated fields the single-listing endpoint returns
- [x] Frontend: `src/pages/ListingDetail.tsx` — image gallery with lightbox, host summary, description, amenities grid (icon-mapped), house rules, reviews list with host replies, and a sticky booking widget: `react-day-picker` range calendar (themed via `.dp-editorial` in `index.css`), guest counters, live client-side price breakdown, real-time availability check, and a `bookingService.create` flow that redirects unauthenticated users to `/login` first. Wired into `/listings/:id`, replacing its `ComingSoon` placeholder.
- [x] Fixed `tsconfig.json`: TypeScript 6 flags `baseUrl` as a deprecated/breaking option (`TS5101`) — removed it and pointed `paths` at `./src/*` directly, which still resolves fine under `moduleResolution: bundler`
- [x] Verified: `tsc -b` and `vite build` both pass clean
- [x] Frontend: `src/pages/Login.tsx` — `react-hook-form` + `zod` validated login form matching the ticket/editorial card style (parchment card, hairline border, mono eyebrow field labels): email/password fields, password visibility toggle, inline field errors, a server-error banner for bad credentials, redirect to `location.state?.from` (or `/`) on success, and an auto-redirect if someone who's already logged in lands on the page
- [x] Frontend: `src/pages/Register.tsx` — same treatment plus first/last name, confirm-password (`zod` `.refine` match check), and a "Traveling / Hosting" segmented toggle wired to the `role` param `useAuth().register` already accepted — the backend has supported `role: 'host'` since session one, it just had no UI control yet
- [x] Frontend: `App.tsx` — swapped `/login` and `/register` from `ComingSoon` to the real pages; added a `/forgot-password` route (still `ComingSoon` — the login form's "Forgot?" link needs somewhere valid to point, and the backend's `forgotPassword`/`resetPassword` endpoints are ready whenever that page gets built)
- [x] Frontend: made the "return to where you came from" redirect actually functional instead of dead code — `ProtectedRoute` and `ListingDetail`'s guest-checkout redirect now pass `state={{ from: location }}` when sending someone to `/login`, so Login/Register have a real location to read and return to
- [x] Housekeeping: removed a stray, empty `src/{components,pages,hooks,services,context,types,lib}` directory left over from an old `mkdir` whose brace expansion never ran
- [x] Verified again: `tsc -b` and `vite build` both pass clean with Login/Register in place
- [x] Frontend: `src/services/wishlist.ts` — new client for the previously-unexposed `GET /users/wishlist` and `POST /users/wishlist/:listingId` endpoints (`getAll` returns populated `Listing[]`, `toggle` returns `{ wishlist, added }`)
- [x] Frontend: `src/components/ListingCard.tsx` — added a heart toggle button (top-right of the image, rating badge moved to bottom-right to make room). Reads wishlisted state straight off `useAuth().user.wishlist` (no extra fetch per card), optimistically flips on click, calls `wishlistService.toggle`, then invalidates the `['wishlist']` query and calls `refreshUser()` so every card and the Wishlist page stay in sync. Logged-out users get redirected to `/login` with a `from` state instead of a silent failure.
- [x] Frontend: `src/pages/Trips.tsx` — `bookingService.getMine()` via React Query, results grouped into sections by `status` (pending/confirmed/completed/cancelled_by_guest/cancelled_by_host/rejected; empty sections hidden), each booking as a compact row (thumbnail, title, city, date range, nights, guest count, price total) rather than a full `ListingCard`. Pending/confirmed rows get a "Cancel stay" action that expands an inline optional-reason field wired to `bookingService.cancel`, invalidating the bookings query on success. Loading skeletons and an empty state with a link to `/search` included.
- [x] Frontend: `src/pages/Wishlist.tsx` — `wishlistService.getAll()` via React Query, rendered as a `ListingCard` grid (each card's heart button removes it and the grid updates via the shared `['wishlist']` query invalidation). Loading skeletons and empty state included.
- [x] Frontend: `App.tsx` — swapped `/trips` and `/wishlist` from `ComingSoon` to the real pages (both already `ProtectedRoute`-wrapped; no route changes needed beyond the element swap)
- [x] Verified again: `tsc -b` and `vite build` both pass clean with the guest dashboard in place

**Known gap (not introduced this session, just noting it):** `package.json` has a `lint` script but no `.eslintrc` was ever committed, so `npm run lint` currently fails with "couldn't find a configuration file." Worth a quick fix whenever someone's touching tooling, but out of scope for page-building sessions.

## Remaining (priority order)
1. Host dashboard (listings, bookings, create/edit listing form) — `listingService.create/update/remove/uploadImages` and `bookingService.getHostBookings/confirm/reject` are ready
2. Admin panel UI
3. Become-a-host landing page — note `POST /users/me/become-host` already exists on the backend (`userRoutes.js`) for upgrading an existing guest account, separate from choosing "Hosting" at signup
4. Forgot/reset password flow — `/forgot-password` still points at `ComingSoon`; the actual request-link and reset-with-token pages aren't built; backend's `forgotPassword`/`resetPassword` endpoints are ready
5. Messaging UI (conversations) — backend routes exist (`messageRoutes.js`/`messageController.js`), no frontend service or pages yet
6. Notifications UI — backend routes exist (`notificationRoutes.js`/`notificationController.js`), no frontend service or pages yet
7. `.eslintrc` — `package.json` has a `lint` script but no config was ever committed, so `npm run lint` fails with "couldn't find a configuration file"

## Next Session Instructions
The guest dashboard is done and verified (`tsc -b` + `vite build` clean): `/trips` groups `bookingService.getMine()` results by status with a cancel action, `/wishlist` renders `wishlistService.getAll()` through the shared `ListingCard` grid, and the heart toggle on `ListingCard` is wired everywhere the card is used (Home, Search, Wishlist). Continue with the **host dashboard**: build out whatever route(s) currently sit behind `ProtectedRoute` + `ComingSoon` for hosts in `App.tsx` (check the route's role-gating there first). `listingService.getMine()` already exists and returns the host's own listings; `listingService.create/update/remove/uploadImages` are ready for a create/edit listing form (check `Listing` in `types/index.ts` for the full shape, and `listingController.js` for which fields are required vs optional server-side before building the form). For the bookings side, `bookingService.getHostBookings()` plus `confirm`/`reject` cover incoming requests — group or filter by status the same way `Trips.tsx` does, and reuse that pattern rather than inventing a new one. Image upload should go through `uploadImages` first to get Cloudinary URLs, then include those URLs in the `create`/`update` payload. Match the editorial language already established (`eyebrow` labels, `hairline` borders, `font-display` headings, the amber/pine/teal palette) — `Trips.tsx` and `Search.tsx` are the closest reference points for a data-table/row-heavy layout. Don't modify completed backend files — API contracts are final.

## Setup
```bash
# Backend
cd backend && npm install && cp .env.example .env  # fill in Mongo URI, JWT secrets, Cloudinary keys
npm run seed   # populates realistic demo data
npm run dev    # http://localhost:5000

# Frontend
cd frontend && npm install
npm run dev    # http://localhost:5173
```

Demo logins after seeding: `admin@stayfolio.com`, `elena.host@stayfolio.com`, `sofia@example.com` — all password `Password123!`
