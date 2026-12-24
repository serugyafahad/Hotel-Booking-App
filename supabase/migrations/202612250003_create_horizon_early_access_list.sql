-- A privacy-first early-access list. Visitors can submit but cannot read or
-- enumerate subscriber addresses through the public Data API.
create table if not exists public.interest_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  consent boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint interest_signups_email_normalized check (email = lower(btrim(email))),
  constraint interest_signups_email_length check (char_length(email) between 6 and 254),
  constraint interest_signups_email_shape check (
    position('@' in email) > 1
    and position('.' in split_part(email, '@', 2)) > 1
  ),
  constraint interest_signups_consent_required check (consent is true and consent_at is not null)
);

create unique index if not exists interest_signups_email_uidx
  on public.interest_signups (email);

alter table public.interest_signups enable row level security;
revoke all on table public.interest_signups from public, anon, authenticated;
grant insert on table public.interest_signups to anon, authenticated;

drop policy if exists "Visitors can join the Horizon early access list" on public.interest_signups;
create policy "Visitors can join the Horizon early access list"
  on public.interest_signups for insert to anon, authenticated
  with check (
    email = lower(btrim(email))
    and char_length(email) between 6 and 254
    and position('@' in email) > 1
    and position('.' in split_part(email, '@', 2)) > 1
    and consent is true
    and consent_at is not null
  );
