# Supabase database setup

## Apply the initial schema

1. Open the Horizon project in Supabase.
2. Open **SQL Editor** → **New query**.
3. Apply `202612250001_initial_guest_schema.sql` first.
4. Apply `202612250002_harden_guest_data_security.sql` second.
5. Confirm that `profiles`, `bookings`, and `saved_stays` appear under **Table Editor** and RLS is enabled.

The migrations enable Row Level Security on every guest-owned table and restrict booking cancellation to the owner of a pending request. Policies restrict profile, booking, and saved-stay rows to the authenticated owner. A database trigger creates a profile row when a Supabase Auth user is created.

## Important prototype boundary

The current website stores signed-in users' saved property IDs and demo trip requests in these RLS-protected tables. Signed-out guest data remains in browser local storage and is not automatically merged into an account on sign-in. The booking flow is still a demonstration: it does not check inventory, reserve a real room, or take payment.

Signed-in saved stays and demo trip requests now use these tables. Booking cancellation updates only the booking status; the database grants authenticated clients column-level update permission for that field. Do not disable RLS and do not put a Supabase secret/service-role key in the browser.

## Required frontend environment

Set these locally in `.env.local` and in the hosting provider's environment settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (the Supabase publishable key is accepted by this variable)

Never commit `.env.local`.
