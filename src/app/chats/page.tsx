import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { ImageOff, MessageCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/data';
import { getPublicImageUrl } from '@/lib/storage';
import { formatChatTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

interface ChatRow {
  id: string;
  buyer_id: string;
  seller_id: string;
  last_message: string | null;
  last_message_at: string | null;
  created_at: string;
  listing: { id: string; title: string; listing_images: { storage_path: string; sort_order: number }[] } | null;
  buyer: { id: string; nickname: string; avatar_url: string | null } | null;
  seller: { id: string; nickname: string; avatar_url: string | null } | null;
}

export default async function ChatsPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="text-muted-foreground px-4 py-10 text-center text-sm">
        Supabase 환경변수를 설정하면 채팅을 이용할 수 있습니다.
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login?redirect=/chats');

  const { data } = await supabase
    .from('chats')
    .select(
      `id, buyer_id, seller_id, last_message, last_message_at, created_at,
       listing:listings (id, title, listing_images (storage_path, sort_order)),
       buyer:users!chats_buyer_id_fkey (id, nickname, avatar_url),
       seller:users!chats_seller_id_fkey (id, nickname, avatar_url)`,
    )
    .order('last_message_at', { ascending: false, nullsFirst: false });

  const chats = (data ?? []) as unknown as ChatRow[];

  if (chats.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center gap-3 py-24 text-center">
        <MessageCircle className="size-12 opacity-40" />
        <p className="text-sm">아직 대화가 없어요.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y">
      {chats.map((chat) => {
        const other = chat.buyer_id === user.id ? chat.seller : chat.buyer;
        const thumb = [...(chat.listing?.listing_images ?? [])].sort(
          (a, b) => a.sort_order - b.sort_order,
        )[0];
        return (
          <li key={chat.id}>
            <Link href={`/chats/${chat.id}`} className="hover:bg-muted/50 flex items-center gap-3 p-4">
              <Avatar className="size-11">
                <AvatarImage src={other?.avatar_url ?? undefined} />
                <AvatarFallback>{other?.nickname?.slice(0, 2) ?? '??'}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{other?.nickname}</span>
                  {chat.last_message_at && (
                    <span className="text-muted-foreground shrink-0 text-[11px]">
                      {formatChatTime(chat.last_message_at)}
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground truncate text-sm">
                  {chat.last_message ?? '대화를 시작해보세요'}
                </p>
              </div>
              <div className="bg-muted relative size-11 shrink-0 overflow-hidden rounded-md">
                {thumb ? (
                  <Image
                    src={getPublicImageUrl(thumb.storage_path)}
                    alt={chat.listing?.title ?? ''}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                ) : (
                  <div className="text-muted-foreground grid h-full place-items-center">
                    <ImageOff className="size-4" />
                  </div>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
