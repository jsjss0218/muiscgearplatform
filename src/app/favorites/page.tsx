import { redirect } from 'next/navigation';
import { Heart } from 'lucide-react';
import { ListingCard } from '@/components/listings/listing-card';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/data';
import type { ListingWithRelations } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function FavoritesPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="text-muted-foreground px-4 py-10 text-center text-sm">
        Supabase 환경변수를 설정하면 찜 목록을 볼 수 있습니다.
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login?redirect=/favorites');

  const { data } = await supabase
    .from('favorites')
    .select(
      `listing:listings (
        *,
        seller:users!listings_seller_id_fkey (id, nickname, avatar_url, region, rating_avg, rating_count),
        gear_details (*),
        studio_details (*),
        listing_images (id, storage_path, sort_order)
      )`,
    )
    .order('created_at', { ascending: false });

  const listings = ((data ?? []) as unknown as { listing: ListingWithRelations | null }[])
    .map((r) => r.listing)
    .filter((l): l is ListingWithRelations => !!l);

  return (
    <div>
      <h1 className="px-4 py-3 text-lg font-semibold">찜한 매물</h1>
      {listings.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-3 py-24 text-center">
          <Heart className="size-12 opacity-40" />
          <p className="text-sm">아직 찜한 매물이 없어요.</p>
        </div>
      ) : (
        <ul className="divide-y">
          {listings.map((l) => (
            <li key={l.id}>
              <ListingCard listing={l} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
