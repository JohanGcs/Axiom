-- Only revert an empty local installation. Preserve existing user data.
begin;
lock table public.profiles in access exclusive mode;
do $$ begin
  if exists (select from public.profiles) then
    raise exception 'Nonempty profiles: restore from a reviewed backup instead';
  end if;
end $$;
drop table public.profiles;
drop function public.validate_profile();
commit;
