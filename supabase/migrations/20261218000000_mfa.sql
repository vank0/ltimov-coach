-- Two-factor sign-in. Once the coach has a verified TOTP factor, his data is reachable only
-- from a session that passed the code (aal2); a password-only session (aal1) sees nothing.
-- Without a factor nothing changes.

create or replace function public.mfa_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;
revoke execute on function public.mfa_ok() from public, anon;
grant execute on function public.mfa_ok() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['clients','services','coupons','sales','payments','appointments','workouts','measures','exercises','templates','photos'] loop
    execute format('create policy mfa on public.%I as restrictive for all to authenticated using ((select public.mfa_ok())) with check ((select public.mfa_ok()))', t);
  end loop;
end $$;

create policy "photos mfa" on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'photos' or (select public.mfa_ok()))
  with check (bucket_id <> 'photos' or (select public.mfa_ok()));
