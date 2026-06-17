-- ============================================================================
-- 0001_init_schema.sql
-- 음향기기 중고거래 마켓플레이스 초기 스키마
-- 모든 금액은 KRW(원) 정수로 저장, 모든 시간은 timestamptz(UTC) 기준
-- ============================================================================

create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ----------------------------------------------------------------------------
-- ENUM 타입 정의
-- ----------------------------------------------------------------------------
do $$ begin
  create type listing_type as enum ('gear', 'studio');           -- 매물 종류: 음향기기 / 스튜디오
exception when duplicate_object then null; end $$;

do $$ begin
  create type listing_status as enum ('active', 'reserved', 'sold', 'hidden'); -- 거래 상태
exception when duplicate_object then null; end $$;

do $$ begin
  create type gear_condition as enum ('new', 'like_new', 'used', 'for_parts');  -- 기기 상태
exception when duplicate_object then null; end $$;

do $$ begin
  create type trade_method as enum ('direct', 'delivery', 'both'); -- 직거래 / 택배 / 둘 다
exception when duplicate_object then null; end $$;

do $$ begin
  create type studio_rental_type as enum ('hourly', 'monthly', 'transfer'); -- 시간제 / 월세 / 양도
exception when duplicate_object then null; end $$;

do $$ begin
  create type report_target as enum ('listing', 'user', 'message'); -- 신고 대상
exception when duplicate_object then null; end $$;

do $$ begin
  create type report_status as enum ('pending', 'reviewing', 'resolved', 'dismissed'); -- 신고 처리 상태
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- users : 공개 프로필 (auth.users 와 1:1 연결)
-- ----------------------------------------------------------------------------
create table if not exists public.users (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text,
  nickname        text not null default '사용자',
  avatar_url      text,
  phone           text,
  phone_verified  boolean not null default false,   -- 휴대폰 본인인증 여부 (게이트 기준)
  region          text,                              -- 활동 지역 (예: 서울 마포구)
  bio             text,
  rating_avg      numeric(2,1) not null default 0,   -- 받은 리뷰 평균 (캐시)
  rating_count    integer not null default 0,        -- 받은 리뷰 수 (캐시)
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- listings : 매물 공통 정보
-- ----------------------------------------------------------------------------
create table if not exists public.listings (
  id           uuid primary key default gen_random_uuid(),
  seller_id    uuid not null references public.users (id) on delete cascade,
  type         listing_type not null,
  title        text not null,
  description  text not null default '',
  price        integer not null default 0 check (price >= 0),  -- 대표 가격(원)
  region       text,                                           -- 거래 지역
  status       listing_status not null default 'active',
  view_count   integer not null default 0,
  is_negotiable boolean not null default false,                -- 가격 제안 가능 여부
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists listings_seller_idx   on public.listings (seller_id);
create index if not exists listings_type_idx      on public.listings (type);
create index if not exists listings_status_idx    on public.listings (status);
create index if not exists listings_region_idx    on public.listings (region);
create index if not exists listings_created_idx   on public.listings (created_at desc);
create index if not exists listings_price_idx     on public.listings (price);
-- 제목/설명 통합 검색용 (간단한 trigram 검색)
create extension if not exists pg_trgm;
create index if not exists listings_title_trgm_idx on public.listings using gin (title gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- gear_details : type='gear' 매물 상세 (1:1)
-- ----------------------------------------------------------------------------
create table if not exists public.gear_details (
  listing_id     uuid primary key references public.listings (id) on delete cascade,
  category       text not null,                       -- 오디오인터페이스, 마이크, 모니터스피커, 신디 등
  brand          text,
  model          text,
  condition      gear_condition not null default 'used',
  purchase_year  integer,
  has_box        boolean not null default false,      -- 정품 박스/구성품 보유
  trade_method   trade_method not null default 'both'
);
create index if not exists gear_category_idx on public.gear_details (category);
create index if not exists gear_brand_idx    on public.gear_details (brand);

-- ----------------------------------------------------------------------------
-- studio_details : type='studio' 매물 상세 (1:1)
-- ----------------------------------------------------------------------------
create table if not exists public.studio_details (
  listing_id       uuid primary key references public.listings (id) on delete cascade,
  studio_type      text not null,                     -- 녹음, 연습, 믹싱 등
  rental_type      studio_rental_type not null default 'hourly',
  area_m2          numeric(6,1),                       -- 면적(㎡)
  hourly_price     integer check (hourly_price >= 0),  -- 시간당 요금(원)
  monthly_price    integer check (monthly_price >= 0), -- 월 요금(원)
  amenities        text[] not null default '{}',       -- 부스, 모니터링, 방음 등
  address_detail   text,
  available_from   date
);
create index if not exists studio_type_idx on public.studio_details (studio_type);

-- ----------------------------------------------------------------------------
-- listing_images : 매물 이미지 (Supabase Storage 경로 저장)
-- ----------------------------------------------------------------------------
create table if not exists public.listing_images (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid not null references public.listings (id) on delete cascade,
  storage_path text not null,                          -- 버킷 내 경로 (예: {listing_id}/{uuid}.jpg)
  sort_order  integer not null default 0,              -- 정렬 순서 (0 = 대표 이미지)
  created_at  timestamptz not null default now()
);
create index if not exists listing_images_listing_idx on public.listing_images (listing_id, sort_order);

-- ----------------------------------------------------------------------------
-- chats : 매물 1건에 대한 구매자-판매자 1:1 대화방
-- ----------------------------------------------------------------------------
create table if not exists public.chats (
  id              uuid primary key default gen_random_uuid(),
  listing_id      uuid not null references public.listings (id) on delete cascade,
  buyer_id        uuid not null references public.users (id) on delete cascade,
  seller_id       uuid not null references public.users (id) on delete cascade,
  last_message    text,
  last_message_at timestamptz,
  created_at      timestamptz not null default now(),
  unique (listing_id, buyer_id)                        -- 매물당 구매자별 대화방 1개
);
create index if not exists chats_buyer_idx  on public.chats (buyer_id, last_message_at desc);
create index if not exists chats_seller_idx on public.chats (seller_id, last_message_at desc);

-- ----------------------------------------------------------------------------
-- messages : 대화 메시지
-- ----------------------------------------------------------------------------
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  chat_id     uuid not null references public.chats (id) on delete cascade,
  sender_id   uuid not null references public.users (id) on delete cascade,
  content     text not null check (length(content) > 0),
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists messages_chat_idx on public.messages (chat_id, created_at);

-- ----------------------------------------------------------------------------
-- favorites : 찜
-- ----------------------------------------------------------------------------
create table if not exists public.favorites (
  user_id     uuid not null references public.users (id) on delete cascade,
  listing_id  uuid not null references public.listings (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index if not exists favorites_listing_idx on public.favorites (listing_id);

-- ----------------------------------------------------------------------------
-- reviews : 거래 후기 (거래 상대에 대한 평가)
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.listings (id) on delete cascade,
  reviewer_id  uuid not null references public.users (id) on delete cascade,  -- 작성자
  reviewee_id  uuid not null references public.users (id) on delete cascade,  -- 평가 대상
  rating       integer not null check (rating between 1 and 5),
  comment      text,
  created_at   timestamptz not null default now(),
  unique (listing_id, reviewer_id, reviewee_id),
  check (reviewer_id <> reviewee_id)
);
create index if not exists reviews_reviewee_idx on public.reviews (reviewee_id);

-- ----------------------------------------------------------------------------
-- reports : 신고
-- ----------------------------------------------------------------------------
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  reporter_id  uuid not null references public.users (id) on delete cascade,
  target_type  report_target not null,
  target_id    uuid not null,                          -- 신고 대상(매물/유저/메시지)의 id
  reason       text not null,
  detail       text,
  status       report_status not null default 'pending',
  created_at   timestamptz not null default now()
);
create index if not exists reports_status_idx on public.reports (status);
create index if not exists reports_target_idx on public.reports (target_type, target_id);
