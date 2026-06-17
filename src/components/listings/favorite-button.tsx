'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// 찜 토글 버튼
export function FavoriteButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setReady(true);
        return;
      }
      const { data } = await supabase
        .from('favorites')
        .select('listing_id')
        .eq('user_id', user.id)
        .eq('listing_id', listingId)
        .maybeSingle();
      setActive(!!data);
      setReady(true);
    })();
  }, [listingId]);

  async function toggle() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push(`/login?redirect=/listings/${listingId}`);
      return;
    }

    // 낙관적 업데이트
    const next = !active;
    setActive(next);
    try {
      if (next) {
        const { error } = await supabase
          .from('favorites')
          .insert({ user_id: user.id, listing_id: listingId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listingId);
        if (error) throw error;
      }
    } catch (err) {
      setActive(!next); // 롤백
      toast.error(err instanceof Error ? err.message : '처리에 실패했습니다.');
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggle}
      disabled={!ready}
      aria-label="찜하기"
    >
      <Heart className={cn('size-5', active && 'fill-red-500 text-red-500')} />
    </Button>
  );
}
