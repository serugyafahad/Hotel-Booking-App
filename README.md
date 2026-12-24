# Horizon from VENUS — Hotel Discovery & Booking

A premium, global hotel discovery and booking experience by VENUS. This repository starts with the responsive discovery experience and is structured to grow into a complete booking product.

 > **Current status:** interactive frontend prototype. Saved stays and demo trip requests persist in the current browser only. No live hotel inventory, reservations, or payment processing is connected. Supabase authentication is implemented but remains inactive until project credentials and provider settings are configured.

## Product direction

**Discover extraordinary stays. Book with confidence. Travel beautifully.**

Horizon is the hotel discovery and booking product from VENUS. It is positioned as an editorial hotel discovery platform: curated properties, thoughtful storytelling, transparent prices, and a calm booking journey. The product is intended for a global audience from day one.

## Brand architecture\n\n- **Product:** Horizon\n- **Parent brand:** VENUS\n- **Public signature:** Horizon from VENUS\n\nHorizon has its own product identity while carrying the VENUS parent-brand signature.\n\n## Stack

- React 19 + Vite
- React Router
- Framer Motion
- Lucide icons
- date-fns
- Responsive CSS

## Run locally

```bash
npm install
Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project before using account authentication.

npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Current experience

- Editorial hero and destination search
- Date and guest selectors
- Curated property cards and ratings
- Save/unsave property interactions (persisted in the browser)
- My Trips guest area with locally persisted demo reservation requests
- Supabase-ready account registration, sign-in, email verification and password recovery UI
- Authenticated sessions managed by Supabase when project environment variables are configured
- Demo request reference, stay dates, room and estimated total
- Cancel a demo request and retain its history
- Responsive mobile navigation
- Brand story and newsletter interaction

## Planned product areas

1. Discovery: destination search, collections, personalised recommendations.
2. Property: room inventory, amenities, reviews, policies, photo galleries.
3. Booking: date/guest selection, availability, transparent taxes and fees.
4. Checkout: guest details, payment provider integration, confirmation.
5. Trips: upcoming, completed, changed and cancelled reservations.
6. Account: profile, preferences, localisation, security.

## Figma source

The intended design source is the team's Horizon / Hotel Booking Figma file. Figma component libraries, variables, styles, Code Connect mappings and original assets still need to be imported and reconciled against this implementation. The current repository uses provisional design tokens and placeholder photography; these are not represented as exported Figma assets.

## Global product requirements

- Localised language, currency, dates and number formats
- Time-zone-aware check-in/check-out handling
- Itemised taxes, fees, deposits and cancellation rules
- Accessible keyboard and screen-reader interactions
- Secure payment provider and hotel inventory integrations
- Clear distinction between estimated prices and confirmed booking totals

## Roadmap

- [x] Establish React/Vite application and visual foundation
- [x] Build responsive discovery landing page
- [ ] Import Figma variables, components, styles and assets
- [ ] Implement full property detail and room selection flow
- [ ] Add booking, checkout and confirmation states
- [x] Add guest-side saved stays and My Trips demo management
- [x] Add Supabase-backed account registration, sign-in and password recovery integration
- [ ] Configure Supabase project, email verification templates and redirect URLs
- [ ] Link guest-side trip history to authenticated accounts and enable cross-device sync
- [ ] Integrate inventory, payments, authentication and notifications
- [ ] Add automated tests, accessibility checks and CI

## License

All rights reserved unless a license is added by the project owner.
