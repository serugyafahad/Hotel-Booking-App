# Supabase database setup

## Apply the initial schema

1. Open the Horizon project in Supabase.
2. Open **SQL Editor** → **New query**.
3. Open `supabase/migrations/202612250001_initial_guest_schema.sql` in this repository.
4. Copy the complete SQL into the editor and run it.
5. Confirm that `profiles`, `bookings`, and `saved_stays` appear under **Table Editor**.

The migration enables Row Level Security on every guest-owned table. Policies restrict profile, booking, and saved-stay rows to the authenticated owner. A database trigger creates a profile row when a Supabase Auth user is created.

## Important prototype boundary

The current website still stores demo trip requests and saved property IDs in browser local storage. Applying this schema does not automatically migrate or synchronise that browser data. The booking flow is still a demonstration: it does not check inventory, reserve a real room, or take payment.

The next application change will connect signed-in users to their profile and move saved stays and demo trip requests to these RLS-protected tables. Do not disable RLS and do not put a Supabase secret/service-role key in the browser.

## Required frontend environment

Set these locally in `.env.local` and in the hosting provider's environment settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (the Supabase publishable key is accepted by this variable)

Never commit `.env.local`.
