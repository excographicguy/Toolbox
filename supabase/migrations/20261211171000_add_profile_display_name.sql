alter table public.profiles
add column if not exists display_name text;

update public.profiles as p
set display_name = coalesce(
  nullif(left(btrim(u.raw_user_meta_data ->> 'display_name'), 40), ''),
  'Community member'
)
from auth.users as u
where p.id = u.id
  and p.display_name is null;

alter table public.profiles
alter column display_name set default 'Community member',
alter column display_name set not null;

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Anyone can read profile display names" on public.profiles;

create policy "Anyone can read profile display names" on public.profiles
for select to anon, authenticated using (true);

revoke select, update on public.profiles from anon, authenticated;
grant select (id, display_name) on public.profiles to anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "Users can update their own display name" on public.profiles;

create policy "Users can update their own display name" on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 40), ''),
      'Community member'
    )
  );
  return new;
end;
$$;
