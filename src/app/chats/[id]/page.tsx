import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/data';
import { ChatRoom } from '@/components/chat/chat-room';
import type { Message } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function ChatRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isSupabaseConfigured()) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?redirect=/chats/${id}`);

  // 채팅방 + 매물 + 상대 정보 (RLS 로 참여자만 조회 가능)
  const { data: chat } = await supabase
    .from('chats')
    .select(
      `id, buyer_id, seller_id,
       listing:listings (id, title, price, status, listing_images (storage_path, sort_order)),
       buyer:users!chats_buyer_id_fkey (id, nickname, avatar_url),
       seller:users!chats_seller_id_fkey (id, nickname, avatar_url)`,
    )
    .eq('id', id)
    .maybeSingle();

  if (!chat) notFound();

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('chat_id', id)
    .order('created_at', { ascending: true });

  type Party = { id: string; nickname: string; avatar_url: string | null } | null;
  const c = chat as unknown as {
    buyer_id: string;
    seller_id: string;
    buyer: Party;
    seller: Party;
    listing: {
      id: string;
      title: string;
      price: number;
      status: string;
      listing_images: { storage_path: string; sort_order: number }[];
    } | null;
  };

  const other = c.buyer_id === user.id ? c.seller : c.buyer;

  return (
    <ChatRoom
      chatId={id}
      currentUserId={user.id}
      otherNickname={other?.nickname ?? '상대방'}
      listing={c.listing}
      initialMessages={(messages ?? []) as Message[]}
    />
  );
}
