'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ImageOff, Send } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatChatTime, formatPrice } from '@/lib/format';
import { getPublicImageUrl } from '@/lib/storage';
import type { Message } from '@/types/database';

interface Props {
  chatId: string;
  currentUserId: string;
  otherNickname: string;
  listing: {
    id: string;
    title: string;
    price: number;
    listing_images: { storage_path: string; sort_order: number }[];
  } | null;
  initialMessages: Message[];
}

// 1:1 실시간 채팅방 (Supabase Realtime 구독)
export function ChatRoom({
  chatId,
  currentUserId,
  otherNickname,
  listing,
  initialMessages,
}: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const thumb = [...(listing?.listing_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  )[0];

  // 새 메시지 수신/전송 시 맨 아래로 스크롤
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Realtime 구독: 해당 채팅방의 INSERT 이벤트
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`chat:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const msg = payload.new as Message;
          // 내가 보낸 메시지는 이미 낙관적으로 추가했으므로 중복 방지
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    setSending(true);
    setText('');

    const supabase = createClient();
    const { data, error } = await supabase
      .from('messages')
      .insert({ chat_id: chatId, sender_id: currentUserId, content })
      .select('*')
      .single();

    if (error) {
      toast.error(error.message);
      setText(content); // 실패 시 입력 복원
    } else if (data) {
      setMessages((prev) =>
        prev.some((m) => m.id === data.id) ? prev : [...prev, data as Message],
      );
    }
    setSending(false);
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      {/* 상단: 뒤로가기 + 상대 + 매물 요약 */}
      <div className="bg-background sticky top-0 z-10 border-b">
        <div className="flex items-center gap-2 px-3 py-2">
          <Link href="/chats" aria-label="뒤로" className="hover:bg-muted rounded-full p-1">
            <ArrowLeft className="size-5" />
          </Link>
          <span className="font-medium">{otherNickname}</span>
        </div>
        {listing && (
          <Link
            href={`/listings/${listing.id}`}
            className="bg-muted/40 flex items-center gap-2 border-t px-3 py-2"
          >
            <div className="bg-muted relative size-9 shrink-0 overflow-hidden rounded">
              {thumb ? (
                <Image
                  src={getPublicImageUrl(thumb.storage_path)}
                  alt={listing.title}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              ) : (
                <div className="text-muted-foreground grid h-full place-items-center">
                  <ImageOff className="size-4" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs">{listing.title}</p>
              <p className="text-sm font-semibold">{formatPrice(listing.price)}</p>
            </div>
          </Link>
        )}
      </div>

      {/* 메시지 목록 */}
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-muted-foreground py-10 text-center text-sm">
            대화를 시작해보세요.
          </p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === currentUserId;
          return (
            <div
              key={m.id}
              className={cn('flex items-end gap-1.5', mine ? 'justify-end' : 'justify-start')}
            >
              {!mine && <span className="w-0" />}
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-3 py-2 text-sm break-words',
                  mine
                    ? 'bg-primary text-primary-foreground rounded-br-sm'
                    : 'bg-muted rounded-bl-sm',
                )}
              >
                {m.content}
              </div>
              <span className="text-muted-foreground shrink-0 text-[10px]">
                {formatChatTime(m.created_at)}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <form onSubmit={send} className="bg-background flex items-center gap-2 border-t p-3">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="메시지를 입력하세요"
          className="bg-muted/50"
        />
        <Button type="submit" size="icon" disabled={sending || !text.trim()}>
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
