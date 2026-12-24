# Supabase database setup

## Migration order

The hosted Horizon project has the following migrations applied. For a fresh environment, replay the SQL files in timestamp order:

1. `20261224224825_secure_profile_trigger_and_saved_stays_policies.sql` — guarded hardening for profile trigger execution and duplicate saved-stay policy.
2. `20261224224840_limit_booking_updates_to_status.sql` — guarded column-level booking update privileges.
3. `20261224224927_restrict_demo_booking_cancellation_transition.sql` — guarded owner-only pending cancellation policy.
4. `20261224230349_create_horizon_early_access_list.sql` — consent-based early-access signups.
5. `202612250001_initial_guest_schema.sql` — profiles, demo bookings and saved stays.
6. `202612250002_harden_guest_data_security.sql` — final consolidated security hardening.

The first three migrations were originally applied to the hosted database before the initial schema file was added to the repository. They are guarded so replaying the timestamp-sorted folder on a fresh database is safe. The final hardening migration reapplies the required restrictions after the guest tables exist.

## Data access model

- `profiles`: authenticated users can read and update only their own profile.
- `saved_stays`: authenticated users can manage only their own saved property IDs.
- `bookings`: authenticated users can create and read their own demo requests. Browser clients may update only the status column, and the RLS policy permits only a one-way transition from `request_received` to `cancelled`.
- `interest_signups`: signed-out and signed-in visitors may insert a normalized email with explicit consent. Client roles cannot read, enumerate, update or delete subscriber records.

RLS is enabled on all four tables. The auth profile trigger is not executable as a public RPC. Never disable RLS and never put a Supabase service-role or secret key in browser code.

## Frontend environment

Set these in `.env.local` and the hosting provider's environment settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Existing installations using `VITE_SUPABASE_ANON_KEY` remain supported by the frontend compatibility fallback. Never commit `.env.local`.

## Guest data behaviour

Signed-in users' profiles, saved stays and demo trip requests are stored in Supabase. Signed-out guest saves and requests stay in browser local storage. On sign-in, the app imports those guest records into the user's account using the database's unique constraints to make repeated imports safe.

## Early-access list

The early-access form stores the normalized email address, consent flag and consent timestamp. The public client can submit a record but cannot read the table. No newsletter or transactional email provider is connected yet, so sign-up capture is not the same as automated email delivery.

## Prototype boundary

The booking flow is a demonstration. It does not check hotel inventory, reserve a real room, confirm supplier availability, or take payment. Property content, room prices, ratings and availability shown in the UI are illustrative. Taxes and property fees are intentionally not invented.
