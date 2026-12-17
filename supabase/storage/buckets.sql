-- supabase/storage/buckets.sql
-- Supabase Storage buckets and RLS policies for shoe product images, staff avatars, and expense receipts.
-- Upsert requires INSERT + SELECT + UPDATE policies.

-- =============================================================================
-- 1. Create Buckets (with strict file size limits and allowed MIME types)
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-images',
    'product-images',
    true,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'avatars',
    'avatars',
    true,
    2097152, -- 2 MB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'expense-receipts',
    'expense-receipts',
    false, -- Private bucket (sensitive financial documents)
    10485760, -- 10 MB
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do nothing;

-- =============================================================================
-- 2. Storage Object RLS Policies
-- =============================================================================

-- product-images: Public read (for Website & POS); Manager-only upload/update/delete
create policy "product_images_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'product-images');

create policy "product_images_manager_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select private.is_manager()));

create policy "product_images_manager_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_manager()))
  with check (bucket_id = 'product-images' and (select private.is_manager()));

create policy "product_images_manager_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_manager()));

-- avatars: Public read; users can manage their own folder (<user_id>/...) or Manager can manage all
create policy "avatars_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

create policy "avatars_own_or_manager_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (
      (select private.is_manager())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy "avatars_own_or_manager_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (select private.is_manager())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  )
  with check (
    bucket_id = 'avatars'
    and (
      (select private.is_manager())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

create policy "avatars_own_or_manager_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (select private.is_manager())
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

-- expense-receipts: Strictly Manager ONLY (private financial documents)
create policy "expense_receipts_manager_select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'expense-receipts' and (select private.is_manager()));

create policy "expense_receipts_manager_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'expense-receipts' and (select private.is_manager()));

create policy "expense_receipts_manager_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'expense-receipts' and (select private.is_manager()))
  with check (bucket_id = 'expense-receipts' and (select private.is_manager()));

create policy "expense_receipts_manager_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'expense-receipts' and (select private.is_manager()));
