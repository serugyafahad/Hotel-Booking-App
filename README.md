# Horizon from VENUS — Hotel Discovery & Booking

A premium, global hotel discovery and booking experience by VENUS. Horizon is an editorial hotel discovery product built around curated stays, considered design, clear information and a calm guest journey.

> **Current status:** interactive frontend prototype with Supabase authentication, guest profiles, saved stays and demo booking requests. Signed-in data is account-owned and synced through Supabase; signed-out guest data stays in the browser and is imported when the guest signs in. Live hotel inventory, real reservations, payment processing and live exchange-rate conversion are not connected.

## Product direction

**Discover extraordinary stays. Book with confidence. Travel beautifully.**

Horizon is the hotel discovery and booking product from VENUS. It is intended for a global audience from day one, with a product identity of its own and the VENUS parent-brand signature.

## Brand architecture

- **Product:** Horizon
- **Parent brand:** VENUS
- **Public signature:** Horizon from VENUS

## Stack

- React 19 + Vite
- Supabase Auth and PostgreSQL
- Framer Motion
- Lucide icons
- date-fns
- Responsive CSS

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the public client credentials from your Supabase project. Never expose a service-role or secret key in frontend code.

3. Start the development server:

   ```bash
   npm run dev
   ```

Create and preview a production build:

```bash
npm run build
npm run preview
```

## Current experience

- Editorial landing page, destination search, curated collections and property cards
- Date and guest selectors
- Property detail pages, photo galleries, amenities and room selection
- Demo booking request flow with guest details, estimated price breakdown and reference
- My Trips history with demo-request cancellation
- Saved stays collection with save/remove actions
- Supabase registration, sign-in, email verification and password recovery
- Editable guest profile: name, phone number and preferred currency
- Account-owned saved stays and booking requests, protected by row-level security
- Guest browser saves and demo requests imported into the signed-in account on sign-in
- Booking form prefilled from the guest's account profile
- Responsive desktop and mobile layouts

## Product areas and next work

1. **Discovery:** live destination search, richer collections and personalised recommendations.
2. **Property:** live property data, reviews, policies, room inventory and availability.
3. **Booking:** server-verified availability, itemised taxes, fees, deposits and cancellation terms.
4. **Checkout:** payment provider integration, secure payment state and confirmed reservations.
5. **Trips:** supplier-backed booking lifecycle, changes, cancellations and notifications.
6. **Account:** profile preferences, localisation, security and account management.

## Figma source

The intended design source is the team's Horizon / Hotel Booking Figma file. Figma variables, components, styles, Code Connect mappings and original assets still need to be imported and reconciled against this implementation. Current design tokens and photography are provisional.

## Global product requirements

- Localised language, currency, dates and number formats
- Live foreign-exchange rates before displaying converted prices
- Time-zone-aware check-in/check-out handling
- Itemised taxes, fees, deposits and cancellation rules
- Accessible keyboard and screen-reader interactions
- Secure hotel inventory, reservation and payment integrations
- Clear distinction between estimated prices and confirmed booking totals

## Roadmap

- [x] Establish React/Vite application and visual foundation
- [x] Build responsive discovery landing page
- [ ] Import Figma variables, components, styles and original assets
- [x] Implement property detail, amenities, gallery and room selection prototype
- [x] Implement guest details and demo booking confirmation flow
- [x] Add saved stays and My Trips guest experience
- [x] Add Supabase authentication and editable guest profiles
- [x] Link signed-in saved stays and demo trips to Supabase
- [x] Import browser-only guest data into the signed-in account
- [ ] Configure production email templates and redirect URLs
- [ ] Connect live inventory, availability, reservations and payments
- [ ] Add live FX conversion, automated tests and expanded accessibility checks

## Important prototype limitations

The listed properties, room rates, ratings and availability are illustrative. A submitted request is a demo record, not a confirmed hotel reservation. No payment is collected. All displayed prices remain in USD until a live exchange-rate source is integrated.

## License

All rights reserved unless a license is added by the project owner.
