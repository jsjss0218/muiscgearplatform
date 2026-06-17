-- ============================================================================
-- 0003_rls.sql
-- 모든 테이블 RLS 활성화 + 정책 정의
-- 핵심 원칙
--   * 읽기: 매물/프로필/리뷰는 공개, 채팅/메시지/찜/신고는 본인 관련만
--   * 쓰기: 본인 소유 행만, 매물 등록/채팅 시작은 휴대폰 인증(is_phone_verified) 필요
-- ============================================================================

alter table public.users           enable row level security;
alter table public.listings        enable row level security;
alter table public.gear_details    enable row level security;
alter table public.studio_details  enable row level security;
alter table public.listing_images  enable row level security;
alter table public.chats           enable row level security;
alter table public.messages        enable row level security;
alter table public.favorites       enable row level security;
alter table public.reviews         enable row level security;
alter table public.reports         enable row level security;

-- ----------------------------------------------------------------------------
-- users
-- ----------------------------------------------------------------------------
drop policy if exists users_select_all on public.users;
create policy users_select_all on public.users
  for select using (true);                              -- 프로필은 공개

drop policy if exists users_insert_self on public.users;
create policy users_insert_self on public.users
  for insert with check (auth.uid() = id);

drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users
  for update using (auth.uid() = id) with check (auth.uid() = id);
-- (phone_verified 위변조는 guard_phone_verified 트리거가 차단)

-- ----------------------------------------------------------------------------
-- listings
-- ----------------------------------------------------------------------------
drop policy if exists listings_select_public on public.listings;
create policy listings_select_public on public.listings
  for select using (
    status <> 'hidden' or seller_id = auth.uid()        -- 숨김 매물은 본인만
  );

drop policy if exists listings_insert_verified on public.listings;
create policy listings_insert_verified on public.listings
  for insert with check (
    auth.uid() = seller_id and public.is_phone_verified()  -- 본인인증 게이트
  );

drop policy if exists listings_update_owner on public.listings;
create policy listings_update_owner on public.listings
  for update using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

drop policy if exists listings_delete_owner on public.listings;
create policy listings_delete_owner on public.listings
  for delete using (auth.uid() = seller_id);

-- 매물 소유자 확인 헬퍼
create or replace function public.owns_listing(p_listing uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (select 1 from public.listings where id = p_listing and seller_id = auth.uid());
$$;

-- ----------------------------------------------------------------------------
-- gear_details / studio_details / listing_images : 부모 매물 소유 기준
-- ----------------------------------------------------------------------------
drop policy if exists gear_select_all on public.gear_details;
create policy gear_select_all on public.gear_details for select using (true);
drop policy if exists gear_write_owner on public.gear_details;
create policy gear_write_owner on public.gear_details
  for all using (public.owns_listing(listing_id)) with check (public.owns_listing(listing_id));

drop policy if exists studio_select_all on public.studio_details;
create policy studio_select_all on public.studio_details for select using (true);
drop policy if exists studio_write_owner on public.studio_details;
create policy studio_write_owner on public.studio_details
  for all using (public.owns_listing(listing_id)) with check (public.owns_listing(listing_id));

drop policy if exists images_select_all on public.listing_images;
create policy images_select_all on public.listing_images for select using (true);
drop policy if exists images_write_owner on public.listing_images;
create policy images_write_owner on public.listing_images
  for all using (public.owns_listing(listing_id)) with check (public.owns_listing(listing_id));

-- ----------------------------------------------------------------------------
-- chats : 구매자/판매자만 접근, 시작은 휴대폰 인증 필요
-- ----------------------------------------------------------------------------
drop policy if exists chats_select_participant on public.chats;
create policy chats_select_participant on public.chats
  for select using (auth.uid() = buyer_id or auth.uid() = seller_id);

drop policy if exists chats_insert_buyer on public.chats;
create policy chats_insert_buyer on public.chats
  for insert with check (
    auth.uid() = buyer_id
    and buyer_id <> seller_id
    and public.is_phone_verified()
  );

drop policy if exists chats_update_participant on public.chats;
create policy chats_update_participant on public.chats
  for update using (auth.uid() = buyer_id or auth.uid() = seller_id);

-- 채팅 참여자 확인 헬퍼
create or replace function public.is_chat_member(p_chat uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.chats
     where id = p_chat and (buyer_id = auth.uid() or seller_id = auth.uid())
  );
$$;

-- ----------------------------------------------------------------------------
-- messages : 채팅 참여자만 읽기/쓰기, 본인 명의로만 전송
-- ----------------------------------------------------------------------------
drop policy if exists messages_select_member on public.messages;
create policy messages_select_member on public.messages
  for select using (public.is_chat_member(chat_id));

drop policy if exists messages_insert_member on public.messages;
create policy messages_insert_member on public.messages
  for insert with check (
    auth.uid() = sender_id and public.is_chat_member(chat_id)
  );

drop policy if exists messages_update_member on public.messages;
create policy messages_update_member on public.messages
  for update using (public.is_chat_member(chat_id)); -- 읽음 처리(read_at) 용

-- ----------------------------------------------------------------------------
-- favorites : 본인 것만
-- ----------------------------------------------------------------------------
drop policy if exists favorites_select_self on public.favorites;
create policy favorites_select_self on public.favorites
  for select using (auth.uid() = user_id);
drop policy if exists favorites_write_self on public.favorites;
create policy favorites_write_self on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- reviews : 읽기 공개, 작성은 본인 명의로만
-- ----------------------------------------------------------------------------
drop policy if exists reviews_select_all on public.reviews;
create policy reviews_select_all on public.reviews for select using (true);
drop policy if exists reviews_insert_self on public.reviews;
create policy reviews_insert_self on public.reviews
  for insert with check (auth.uid() = reviewer_id and reviewer_id <> reviewee_id);
drop policy if exists reviews_update_self on public.reviews;
create policy reviews_update_self on public.reviews
  for update using (auth.uid() = reviewer_id) with check (auth.uid() = reviewer_id);
drop policy if exists reviews_delete_self on public.reviews;
create policy reviews_delete_self on public.reviews
  for delete using (auth.uid() = reviewer_id);

-- ----------------------------------------------------------------------------
-- reports : 본인이 작성한 신고만 조회, 작성은 본인 명의로만
-- (운영자 처리는 service_role 로 RLS 우회)
-- ----------------------------------------------------------------------------
drop policy if exists reports_select_self on public.reports;
create policy reports_select_self on public.reports
  for select using (auth.uid() = reporter_id);
drop policy if exists reports_insert_self on public.reports;
create policy reports_insert_self on public.reports
  for insert with check (auth.uid() = reporter_id);
