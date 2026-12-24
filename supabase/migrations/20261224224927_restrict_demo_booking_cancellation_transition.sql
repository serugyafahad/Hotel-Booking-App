-- Guarded replay of the hosted booking-cancellation policy.
do $$
begin
  if to_regclass('public.bookings') is not null then
    drop policy if exists "Bookings are cancellable by their owner" on public.bookings;
    create policy "Bookings are cancellable by their owner"
      on public.bookings for update to authenticated
      using ((select auth.uid()) = user_id and status = 'request_received')
      with check ((select auth.uid()) = user_id and status = 'cancelled');
  end if;
end;
$$;
