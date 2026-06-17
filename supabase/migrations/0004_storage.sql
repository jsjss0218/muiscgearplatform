-- ============================================================================
-- 0004_storage.sql
-- 매물 이미지용 Storage 버킷 + 정책
-- 경로 규칙: listing-images/{user_id}/{listing_id}/{filename}
--   → 첫 번째 폴더(user_id)를 기준으로 본인만 업로드/삭제 가능
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-images',
  'listing-images',
  true,                                   -- 공개 읽기 (매물 이미지 노출)
  5242880,                                -- 5MB 제한
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 공개 읽기
drop policy if exists "listing images public read" on storage.objects;
create policy "listing images public read" on storage.objects
  for select using (bucket_id = 'listing-images');

-- 업로드: 휴대폰 인증 + 본인 폴더({user_id}/...)에만
drop policy if exists "listing images insert own" on storage.objects;
create policy "listing images insert own" on storage.objects
  for insert with check (
    bucket_id = 'listing-images'
    and auth.uid()::text = (storage.foldername(name))[1]
    and public.is_phone_verified()
  );

-- 수정/삭제: 본인 폴더만
drop policy if exists "listing images update own" on storage.objects;
create policy "listing images update own" on storage.objects
  for update using (
    bucket_id = 'listing-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "listing images delete own" on storage.objects;
create policy "listing images delete own" on storage.objects
  for delete using (
    bucket_id = 'listing-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
