# Horizon from VENUS — Hotel Discovery & Booking

A premium, global hotel discovery experience by VENUS. Horizon combines editorial discovery, thoughtful property storytelling and a calm guest journey.

> **Current status:** interactive product preview with Supabase authentication, editable guest profiles, account-owned saved stays and demo booking requests. It includes cached daily indicative FX conversion and a consent-based early-access list. Properties, ratings, room rates and availability are sample content. Live hotel inventory, real reservations, payment processing and transactional email are not connected.

## Product direction

**Discover extraordinary stays. Book with confidence. Travel beautifully.**

Horizon is the hotel discovery and booking product from VENUS. It has its own product identity with the VENUS parent-brand signature.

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
- Node.js built-in test runner

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project. The app also accepts the older `VITE_SUPABASE_ANON_KEY` variable for existing local setups. Never expose a service-role or secret key in frontend code.

3. Start the development server:

   ```bash
   npm run dev
   ```

Create and preview a production build:

```bash
npm run build
npm run preview
```

Run the unit tests:

```bash
npm test
```

## Current experience

- Editorial landing page with destination suggestions and responsive search
- Curated collections, budget filter, sorting and clear-filter action
- Dynamic check-in/check-out defaults, date validation and guest selection up to 20
- Property detail pages with amenities, room selection and full-screen photo viewing
- Transparent demo booking request with unique reference and guest details
- Accurate night-count and subtotal calculations; no invented tax or fee percentages
- My Trips with date formatting, explicit status labels and pending-request cancellation
- Saved stays collection with account sync
- Supabase registration, sign-in, email verification, password recovery and password update
- Editable guest profile: name, phone number and preferred currency
- Account-owned profile, saved-stay and demo-trip records protected by row-level security
- Browser-only guest saves and demo requests imported into the signed-in account
- Daily indicative currency conversion, including UGX, with local caching and visible provider attribution
- Consent-based early-access sign-up stored in a private-by-default Supabase table
- FAQ and explicit preview disclosures

## Product areas and next work

1. **Discovery:** connect a licensed hotel/property content provider and richer destination search.
2. **Property:** verified property data, reviews, photos, room inventory, policies and availability.
3. **Booking:** supplier-side availability checks, itemised taxes, fees, deposits and cancellation terms.
4. **Checkout:** payment-provider integration, secure payment state, refunds and confirmed reservations.
5. **Trips:** supplier-backed booking lifecycle, amendments, cancellations and transactional notifications.
6. **Operations:** support tooling, early-access email delivery, abuse protection and analytics.

## Figma source

The intended design source is the team's Horizon / Hotel Booking Figma file. Figma variables, components, styles, Code Connect mappings and original assets still need to be imported and reconciled against this implementation. Current design tokens and photography are provisional.

## Global product requirements

- Localised language, currency, dates and number formats
- Live FX source with caching and clear indicative-rate disclosure
- Time-zone-aware check-in/check-out handling
- Itemised taxes, fees, deposits and cancellation rules from the actual supplier
- Accessible keyboard and screen-reader interactions
- Secure hotel inventory, reservation and payment integrations
- Clear distinction between estimates, requests and confirmed reservations

## Roadmap

- [x] Establish React/Vite application and visual foundation
- [x] Build responsive editorial discovery landing page
- [x] Add destination search, collections, budget filtering and sorting
- [x] Implement property detail, gallery, amenities and room selection prototype
- [x] Implement guest details and demo booking confirmation flow
- [x] Add saved stays and My Trips guest experience
- [x] Add Supabase authentication, password recovery and editable guest profiles
- [x] Link signed-in saved stays and demo trips to Supabase
- [x] Import browser-only guest data into signed-in accounts
- [x] Add daily indicative FX conversion and cached currency preferences
- [x] Add consent-based early-access capture
- [x] Add unit tests and CI test/build steps
- [ ] Import Figma variables, components, styles and original assets
- [ ] Configure production email templates, redirects and transactional mail
- [ ] Connect live property inventory, availability, reservations and payments
- [ ] Add end-to-end browser tests, database RLS test suite and accessibility audit
- [ ] Add operations dashboard, rate limiting and support workflows

## Important preview limitations

The listed properties, room rates, ratings and availability are illustrative. A submitted request is a demo record, not a confirmed hotel reservation. No payment is collected. Displayed FX conversions use a third-party daily reference rate and are not guaranteed transaction rates. The early-access list records consent and email addresses in Supabase, but an email delivery provider is not yet connected.

## License

All rights reserved unless a license is added by the project owner.
