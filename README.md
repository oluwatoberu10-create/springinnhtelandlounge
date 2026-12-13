# Spring Inn Hotel & Lounge — website

Official site for Spring Inn Hotel & Lounge, No. 12 Mike Amadi Street, off Airport Road, Rukpokwu, Port Harcourt.

- **Stack:** Vite + React + TypeScript + Tailwind CSS v4, GSAP/ScrollTrigger + Lenis for motion.
- **Booking:** guests book online (`/api/bookings`, a Vercel function). Bookings are stored in Postgres (Neon) and start as *pending*; the front desk confirms or cancels them at **`/admin`**.
- **Rates:** `src/pricing.ts` (Standard ₦25,000, Deluxe ₦30,000 per room per night). The server prices every booking from this file.
- **Content:** `src/data.ts` (only facts verified from the hotel's Instagram and Google listing).
- **Media:** `public/assets/hotel/`, generated from the hotel's Instagram by `scripts/build-assets.mjs`.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string (the `bookings` table is created automatically). |
| `ADMIN_PASSWORD` | Password for the `/admin` bookings page. |

## Local development

```bash
npm install
echo "ADMIN_PASSWORD=choose-one" > .env.local   # add DATABASE_URL to use a real database
npm run dev                                      # without DATABASE_URL, bookings are kept in memory
```
