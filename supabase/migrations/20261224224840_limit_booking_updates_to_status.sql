-- Guarded replay of the hosted privilege hardening operation.
do $$
begin
  if to_regclass('public.bookings') is not null then
    revoke update on table public.bookings from authenticated;
    grant update (status) on table public.bookings to authenticated;
  end if;
end;
$$;
