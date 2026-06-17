import { notFound } from 'next/navigation';
import { Eye, MapPin, Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ImageGallery } from '@/components/listings/image-gallery';
import { StartChatButton } from '@/components/listings/start-chat-button';
import { FavoriteButton } from '@/components/listings/favorite-button';
import { getListingById } from '@/lib/data';
import { formatPrice, formatRelativeTime } from '@/lib/format';
import {
  CONDITION_LABELS,
  RENTAL_TYPE_LABELS,
  STATUS_LABELS,
  TRADE_METHOD_LABELS,
} from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  const images = [...(listing.listing_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => img.storage_path);

  const gear = listing.gear_details;
  const studio = listing.studio_details;

  return (
    <div className="pb-24">
      <ImageGallery paths={images} title={listing.title} />

      {/* 판매자 정보 */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar className="size-10">
          <AvatarImage src={listing.seller?.avatar_url ?? undefined} />
          <AvatarFallback>{listing.seller?.nickname?.slice(0, 2) ?? '판매'}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {listing.seller?.nickname ?? '알 수 없음'}
          </p>
          <p className="text-muted-foreground flex items-center gap-1 text-xs">
            {listing.seller?.region && (
              <span className="flex items-center gap-0.5">
                <MapPin className="size-3" />
                {listing.seller.region}
              </span>
            )}
            {(listing.seller?.rating_count ?? 0) > 0 && (
              <span className="flex items-center gap-0.5">
                <Star className="size-3 fill-amber-400 text-amber-400" />
                {listing.seller?.rating_avg} ({listing.seller?.rating_count})
              </span>
            )}
          </p>
        </div>
      </div>

      <Separator />

      {/* 제목/가격/메타 */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            {listing.type === 'gear' ? '음향기기' : '스튜디오'}
          </Badge>
          {listing.status !== 'active' && (
            <Badge variant="outline">{STATUS_LABELS[listing.status]}</Badge>
          )}
          {gear?.category && (
            <span className="text-muted-foreground text-xs">{gear.category}</span>
          )}
        </div>
        <h1 className="mt-2 text-lg leading-snug font-semibold">{listing.title}</h1>
        <p className="mt-1 text-2xl font-bold">{formatPrice(listing.price)}</p>
        {listing.is_negotiable && (
          <span className="text-muted-foreground text-xs">가격 제안 가능</span>
        )}

        <div className="text-muted-foreground mt-2 flex items-center gap-3 text-xs">
          <span>{formatRelativeTime(listing.created_at)}</span>
          <span className="flex items-center gap-0.5">
            <Eye className="size-3" />
            {listing.view_count}
          </span>
        </div>
      </div>

      <Separator />

      {/* 상세 스펙 */}
      <div className="space-y-2 px-4 py-4 text-sm">
        {gear && (
          <dl className="grid grid-cols-[80px_1fr] gap-y-2">
            {gear.brand && <SpecRow label="브랜드" value={gear.brand} />}
            {gear.model && <SpecRow label="모델명" value={gear.model} />}
            <SpecRow label="상태" value={CONDITION_LABELS[gear.condition]} />
            <SpecRow label="거래방법" value={TRADE_METHOD_LABELS[gear.trade_method]} />
            {gear.purchase_year && (
              <SpecRow label="구매연도" value={`${gear.purchase_year}년`} />
            )}
            <SpecRow label="구성품" value={gear.has_box ? '박스/구성품 보유' : '본품만'} />
          </dl>
        )}
        {studio && (
          <dl className="grid grid-cols-[80px_1fr] gap-y-2">
            <SpecRow label="유형" value={studio.studio_type} />
            <SpecRow label="이용방식" value={RENTAL_TYPE_LABELS[studio.rental_type]} />
            {studio.hourly_price != null && (
              <SpecRow label="시간당" value={formatPrice(studio.hourly_price)} />
            )}
            {studio.monthly_price != null && (
              <SpecRow label="월 요금" value={formatPrice(studio.monthly_price)} />
            )}
            {studio.area_m2 != null && (
              <SpecRow label="면적" value={`${studio.area_m2}㎡`} />
            )}
            {studio.address_detail && (
              <SpecRow label="위치" value={studio.address_detail} />
            )}
            {studio.amenities.length > 0 && (
              <SpecRow label="편의시설" value={studio.amenities.join(', ')} />
            )}
          </dl>
        )}
      </div>

      <Separator />

      {/* 설명 */}
      <div className="px-4 py-4">
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{listing.description}</p>
      </div>

      {/* 하단 고정 액션바 */}
      <div className="bg-background fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-lg items-center gap-2 border-t p-3">
        <FavoriteButton listingId={listing.id} />
        <div className="flex flex-1 flex-col">
          <span className="text-base leading-tight font-bold">
            {formatPrice(listing.price)}
          </span>
        </div>
        <StartChatButton listingId={listing.id} sellerId={listing.seller_id} />
      </div>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
