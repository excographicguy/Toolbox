insert into
  storage.buckets (id, name, public, allowed_mime_types)
values
  (
    'resource-images',
    'resource-images',
    true,
    array['image/*']
  )
on conflict (id) do update
set
  public = excluded.public,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can upload resource images" on storage.objects;

create policy "Anyone can upload resource images" on storage.objects for insert to anon,
authenticated
with
  check (bucket_id = 'resource-images');