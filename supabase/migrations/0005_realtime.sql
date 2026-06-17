-- ============================================================================
-- 0005_realtime.sql
-- 실시간 채팅을 위한 Realtime publication 설정
-- messages, chats 테이블 변경사항을 구독할 수 있게 한다.
-- (RLS 가 적용되므로 채팅 참여자만 해당 행 이벤트를 수신)
-- ============================================================================

do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.chats;
exception when duplicate_object then null; end $$;

-- UPDATE/DELETE 이벤트에서 이전 행 정보를 받기 위해 REPLICA IDENTITY FULL 설정
alter table public.messages replica identity full;
alter table public.chats    replica identity full;
