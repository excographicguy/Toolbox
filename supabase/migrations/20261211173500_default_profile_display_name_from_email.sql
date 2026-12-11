update public.profiles as p
set display_name = coalesce(
  nullif(left(btrim(split_part(u.email, '@', 1)), 40), ''),
  'Community member'
)
from auth.users as u
where p.id = u.id
  and (p.display_name is null or p.display_name = 'Community member');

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
      nullif(left(btrim(split_part(new.email, '@', 1)), 40), ''),
      'Community member'
    )
  );
  return new;
end;
$$;
