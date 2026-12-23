create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  locale text not null check (locale in ('es', 'en')),
  theme text not null check (theme in ('auto', 'light', 'dark')),
  timezone text not null check (length(timezone) between 1 and 100),
  version integer not null default 1 check (version > 0),
  planning_revision bigint not null default 0 check (planning_revision >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.validate_profile() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if (new.timezone <> 'UTC' and new.timezone !~ '^[A-Za-z]+/')
    or not exists (select from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'Invalid timezone' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' then
    new.version := old.version + 1;
    new.updated_at := now();
    if new.timezone <> old.timezone then
      new.planning_revision := old.planning_revision + 1;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.validate_profile() from public, anon, authenticated;
create trigger validate_profile before insert or update on public.profiles
for each row execute function public.validate_profile();

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, insert(locale, theme, timezone), update(locale, theme, timezone)
  on public.profiles to authenticated;

create policy read_self on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy create_self on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy edit_self on public.profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
