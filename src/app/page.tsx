import { PackageOpen } from 'lucide-react';
import { ListingFilters } from '@/components/listings/listing-filters';
import { ListingCard } from '@/components/listings/listing-card';
import { getListings, isSupabaseConfigured, type ListingFilters as Filters } from '@/lib/data';
import { PRICE_RANGES } from '@/lib/constants';
import type { ListingType } from '@/types/database';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const priceRange = PRICE_RANGES[Number(pick(sp.price) ?? 0)] ?? PRICE_RANGES[0];

  const filters: Filters = {
    type: pick(sp.type) as ListingType | undefined,
    q: pick(sp.q),
    category: pick(sp.category),
    region: pick(sp.region),
    minPrice: priceRange.min,
    maxPrice: priceRange.max,
    sort: (pick(sp.sort) as Filters['sort']) ?? 'latest',
  };

  const listings = await getListings(filters);
  const configured = isSupabaseConfigured();

  return (
    <div>
      <ListingFilters />

      {!configured && (
        <div className="m-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          Supabase 환경변수가 설정되지 않았습니다. <code>.env.example</code>를{' '}
          <code>.env.local</code>로 복사하고 키를 입력하면 실제 데이터가 표시됩니다.
        </div>
      )}

      {listings.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-3 py-24 text-center">
          <PackageOpen className="size-12 opacity-40" />
          <p className="text-sm">조건에 맞는 매물이 없어요.</p>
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
