import Link from 'next/link';
import Image from 'next/image';
import { ImageOff, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatPriceShort, formatRelativeTime } from '@/lib/format';
import { getPublicImageUrl } from '@/lib/storage';
import { STATUS_LABELS } from '@/lib/constants';
import type { ListingWithRelations } from '@/types/database';

// 매물 목록 카드 (모바일 가로형)
export function ListingCard({ listing }: { listing: ListingWithRelations }) {
  const thumb = [...(listing.listing_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  )[0];

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="hover:bg-muted/50 flex gap-3 p-3 transition-colors"
    >
      <div className="bg-muted relative size-24 shrink-0 overflow-hidden rounded-lg">
        {thumb ? (
          <Image
            src={getPublicImageUrl(thumb.storage_path)}
            alt={listing.title}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <div className="text-muted-foreground grid h-full place-items-center">
            <ImageOff className="size-6" />
          </div>
        )}
        {listing.status !== 'active' && (
          <div className="absolute inset-0 grid place-items-center bg-black/55">
            <span className="text-xs font-semibold text-white">
              {STATUS_LABELS[listing.status]}
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
            {listing.type === 'gear' ? '음향기기' : '스튜디오'}
          </Badge>
          {listing.type === 'gear' && listing.gear_details?.category && (
            <span className="text-muted-foreground truncate text-[11px]">
              {listing.gear_details.category}
            </span>
          )}
        </div>
        <h3 className="mt-0.5 line-clamp-2 text-sm leading-snug font-medium">
          {listing.title}
        </h3>
        <p className="mt-auto text-base font-bold">{formatPriceShort(listing.price)}</p>
        <div className="text-muted-foreground flex items-center gap-2 text-[11px]">
          {listing.region && (
            <span className="flex items-center gap-0.5">
              <MapPin className="size-3" />
              {listing.region}
            </span>
          )}
          <span>{formatRelativeTime(listing.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}
