-- Publicly readable property photos; uploads and deletes are admin-only.
-- Run this migration in the Supabase SQL Editor before using Admin photo uploads.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-images',
  'property-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view property photos" on storage.objects;
create policy "Public can view property photos"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'property-images');

drop policy if exists "Admins can upload property photos" on storage.objects;
create policy "Admins can upload property photos"
on storage.objects for insert
to authenticated
with check (bucket_id = 'property-images' and public.is_admin());

drop policy if exists "Admins can update property photos" on storage.objects;
create policy "Admins can update property photos"
on storage.objects for update
to authenticated
using (bucket_id = 'property-images' and public.is_admin())
with check (bucket_id = 'property-images' and public.is_admin());

drop policy if exists "Admins can delete property photos" on storage.objects;
create policy "Admins can delete property photos"
on storage.objects for delete
to authenticated
using (bucket_id = 'property-images' and public.is_admin());
