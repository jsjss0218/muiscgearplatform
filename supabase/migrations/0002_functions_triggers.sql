-- ============================================================================
-- 0002_functions_triggers.sql
-- 트리거 함수: 신규 가입 프로필 생성, updated_at 자동 갱신,
-- 휴대폰 인증 위변조 방지, 채팅 last_message 동기화, 리뷰 평점 캐시
-- ============================================================================

-- ----------------------------------------------------------------------------
-- updated_at 자동 갱신
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated on public.users;
create trigger trg_users_updated
  before update on public.users
  for each row execute function public.set_updated_at();

drop trigger if exists trg_listings_updated on public.listings;
create trigger trg_listings_updated
  before update on public.listings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 신규 auth 사용자 → public.users 프로필 자동 생성
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, phone, nickname, phone_verified)
  values (
    new.id,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data ->> 'nickname', split_part(coalesce(new.email, '사용자'), '@', 1)),
    new.phone_confirmed_at is not null
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_auth_user_created on auth.users;
create trigger trg_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 휴대폰 인증 위변조 방지
-- public.users.phone_verified 값은 사용자가 임의로 true 로 바꿀 수 없고
-- 항상 auth.users.phone_confirmed_at 의 실제 상태를 따라가도록 강제한다.
-- ----------------------------------------------------------------------------
create or replace function public.guard_phone_verified()
returns trigger
language plpgsql
security definer set search_path = public, auth
as $$
begin
  if new.phone_verified is distinct from old.phone_verified
     or new.phone is distinct from old.phone then
    select (u.phone_confirmed_at is not null), u.phone
      into new.phone_verified, new.phone
      from auth.users u
     where u.id = new.id;
    new.phone_verified := coalesce(new.phone_verified, false);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_users_phone_guard on public.users;
create trigger trg_users_phone_guard
  before update on public.users
  for each row execute function public.guard_phone_verified();

-- 로그인 사용자가 OTP 인증 직후 호출하는 동기화 RPC.
-- auth 의 실제 인증 상태를 읽어 프로필에 반영한다(클라이언트 위변조 불가).
create or replace function public.sync_phone_verification()
returns boolean
language plpgsql
security definer set search_path = public, auth
as $$
declare
  v_confirmed boolean;
  v_phone text;
begin
  select (phone_confirmed_at is not null), phone
    into v_confirmed, v_phone
    from auth.users where id = auth.uid();

  update public.users
     set phone_verified = coalesce(v_confirmed, false),
         phone = coalesce(v_phone, phone)
   where id = auth.uid();

  return coalesce(v_confirmed, false);
end;
$$;

-- ----------------------------------------------------------------------------
-- 휴대폰 인증 여부 헬퍼 (RLS 게이트에서 사용)
-- ----------------------------------------------------------------------------
create or replace function public.is_phone_verified()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select coalesce((select phone_verified from public.users where id = auth.uid()), false);
$$;

-- ----------------------------------------------------------------------------
-- 메시지 생성 시 채팅방의 last_message / last_message_at 동기화
-- ----------------------------------------------------------------------------
create or replace function public.sync_chat_last_message()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.chats
     set last_message = left(new.content, 200),
         last_message_at = new.created_at
   where id = new.chat_id;
  return new;
end;
$$;

drop trigger if exists trg_message_sync_chat on public.messages;
create trigger trg_message_sync_chat
  after insert on public.messages
  for each row execute function public.sync_chat_last_message();

-- ----------------------------------------------------------------------------
-- 리뷰 생성/삭제 시 대상자 평점 캐시(rating_avg, rating_count) 갱신
-- ----------------------------------------------------------------------------
create or replace function public.recalc_user_rating(p_user uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.users u
     set rating_count = sub.cnt,
         rating_avg   = sub.avg
    from (
      select count(*)::int as cnt,
             coalesce(round(avg(rating)::numeric, 1), 0) as avg
        from public.reviews
       where reviewee_id = p_user
    ) sub
   where u.id = p_user;
$$;

create or replace function public.handle_review_change()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.recalc_user_rating(old.reviewee_id);
    return old;
  else
    perform public.recalc_user_rating(new.reviewee_id);
    return new;
  end if;
end;
$$;

drop trigger if exists trg_review_change on public.reviews;
create trigger trg_review_change
  after insert or update or delete on public.reviews
  for each row execute function public.handle_review_change();

-- ----------------------------------------------------------------------------
-- 매물 조회수 증가 RPC (상세 진입 시 호출)
-- ----------------------------------------------------------------------------
create or replace function public.increment_listing_view(p_listing uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.listings set view_count = view_count + 1 where id = p_listing;
$$;
