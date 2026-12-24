-- Horizon initial account and guest-data schema
-- Apply once in Supabase Dashboard → SQL Editor → New query.
-- All guest-owned rows are protected by Row Level Security.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  preferred_currency text not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  property_id integer not null,
  property_name text not null,
  destination text not null,
  property_image text,
  room_name text not null,
  check_in date not null,
  check_out date not null,
  guests integer not null default 1 check (guests between 1 and 20),
  guest_name text not null,
  guest_email text not null,
  guest_phone text,
  special_requests text,
  nights integer not null check (nights > 0),
  estimated_total numeric(12,2) not null check (estimated_total >= 0),
  currency text not null default 'USD',
  status text not null default 'request_received'
    check (status in ('request_received','confirmed','cancelled','completed')),
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_valid_dates check (check_out > check_in)
);

create index if not exists bookings_user_created_idx
  on public.bookings (user_id, created_at desc);

create table if not exists public.saved_stays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  property_id integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, property_id)
);

create index if not exists saved_stays_user_idx on public.saved_stays (user_id);

alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.saved_stays enable row level security;

drop policy if exists "Profiles are readable by their owner" on public.profiles;
create policy "Profiles are readable by their owner"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Profiles are insertable by their owner" on public.profiles;
create policy "Profiles are insertable by their owner"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Profiles are editable by their owner" on public.profiles;
create policy "Profiles are editable by their owner"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Bookings are readable by their owner" on public.bookings;
create policy "Bookings are readable by their owner"
  on public.bookings for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Bookings are creatable by their owner" on public.bookings;
create policy "Bookings are creatable by their owner"
  on public.bookings for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Bookings are cancellable by their owner" on public.bookings;
create policy "Bookings are cancellable by their owner"
  on public.bookings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Saved stays are readable by their owner" on public.saved_stays;
create policy "Saved stays are readable by their owner"
  on public.saved_stays for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Saved stays are manageable by their owner" on public.saved_stays;
create policy "Saved stays are manageable by their owner"
  on public.saved_stays for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings
  for each row execute procedure public.set_updated_at();

-- Explicitly grant only the authenticated role the table operations used by the app.
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.bookings to authenticated;
grant select, insert, delete on public.saved_stays to authenticated;
