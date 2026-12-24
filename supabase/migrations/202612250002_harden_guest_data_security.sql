-- Keep the auth profile trigger internal to the auth.users trigger.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- The owner-scoped ALL policy already includes SELECT; avoid duplicate permissive policies.
drop policy if exists "Saved stays are readable by their owner" on public.saved_stays;

-- Booking owners can cancel a pending demo request, but cannot rewrite its details
-- or mark it confirmed/completed from the browser client.
revoke update on table public.bookings from authenticated;
grant update (status) on table public.bookings to authenticated;

drop policy if exists "Bookings are cancellable by their owner" on public.bookings;
create policy "Bookings are cancellable by their owner"
  on public.bookings for update to authenticated
  using ((select auth.uid()) = user_id and status = 'request_received')
  with check ((select auth.uid()) = user_id and status = 'cancelled');
