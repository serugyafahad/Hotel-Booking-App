-- This operation was applied to the hosted database after the initial schema.
-- Guard it so a fresh database can replay timestamp-sorted migrations safely:
-- the initial schema file has a local-time timestamp later than these UTC entries.
do $$
begin
  if to_regprocedure('public.handle_new_user()') is not null then
    revoke execute on function public.handle_new_user() from public, anon, authenticated;
  end if;
  if to_regclass('public.saved_stays') is not null then
    drop policy if exists "Saved stays are readable by their owner" on public.saved_stays;
  end if;
end;
$$;
