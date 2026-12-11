-- profile table
create table if not exists public.profiles (
  id uuid primary key references auth.users (id),
  email text not null,
  is_admin bool not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;

create policy "Users can read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

insert into public.profiles (id, email)
select u.id, u.email
from auth.users as u
left join public.profiles as p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

-- resources table with policies
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid (),
  creator_id uuid not null references public.profiles (id),
  name text not null,
  description text not null,
  image_path text not null,
  url text not null,
  tags text[],
  created_at timestamptz not null default now()
);

alter table public.resources enable row level security;

alter table public.resources
alter column creator_id
set default auth.uid ();

drop policy if exists "Authenticated users can submit resources" on public.resources;

create policy "Authenticated users can submit resources" on public.resources for insert to authenticated
with
  check (
    creator_id = (
      select
        auth.uid ()
    )
  );

drop policy if exists "Anyone can view resources" on public.resources;

create policy "Anyone can view resources" on public.resources for
select
  to anon,
  authenticated using (true);

-- favorites table with policies
create table if not exists public.profile_favorites (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, resource_id)
);

alter table public.profile_favorites enable row level security;

drop policy if exists "Users can view their own favorites" on public.profile_favorites;

create policy "Users can view their own favorites" on public.profile_favorites for
select
  to authenticated using (
    (
      select
        auth.uid ()
    ) = profile_id
  );

drop policy if exists "Users can add their own favorites" on public.profile_favorites;

create policy "Users can add their own favorites" on public.profile_favorites for insert to authenticated
with
  check (
    (
      select
        auth.uid ()
    ) = profile_id
  );

drop policy if exists "Users can remove their own favorites" on public.profile_favorites;

create policy "Users can remove their own favorites" on public.profile_favorites for delete to authenticated using (
  (
    select
      auth.uid ()
  ) = profile_id
);