'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

// 매물 상세에서 판매자에게 1:1 채팅 시작
// - 비로그인: 로그인으로 이동
// - 미인증: 본인인증 페이지로 이동 (휴대폰 게이트)
// - 기존 대화가 있으면 재사용(unique 제약), 없으면 생성
export function StartChatButton({
  listingId,
  sellerId,
}: {
  listingId: string;
  sellerId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push(`/login?redirect=/listings/${listingId}`);
        return;
      }
      if (user.id === sellerId) {
        toast.info('내 매물에는 채팅을 시작할 수 없어요.');
        return;
      }

      // 본인인증 여부 확인
      const { data: profile } = await supabase
        .from('users')
        .select('phone_verified')
        .eq('id', user.id)
        .maybeSingle();
      if (!profile?.phone_verified) {
        router.push(`/verify-phone?redirect=/listings/${listingId}`);
        return;
      }

      // 기존 대화방 조회
      const { data: existing } = await supabase
        .from('chats')
        .select('id')
        .eq('listing_id', listingId)
        .eq('buyer_id', user.id)
        .maybeSingle();

      let chatId = existing?.id;
      if (!chatId) {
        const { data: created, error } = await supabase
          .from('chats')
          .insert({ listing_id: listingId, buyer_id: user.id, seller_id: sellerId })
          .select('id')
          .single();
        if (error) throw error;
        chatId = created.id;
      }

      router.push(`/chats/${chatId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '채팅을 시작할 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleClick} disabled={loading} className="flex-1 gap-1.5">
      <MessageCircle className="size-4" />
      {loading ? '연결 중…' : '채팅하기'}
    </Button>
  );
}
