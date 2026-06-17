'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ImageUploader } from '@/components/listings/image-uploader';
import { cn } from '@/lib/utils';
import {
  CONDITION_LABELS,
  GEAR_CATEGORIES,
  REGIONS,
  RENTAL_TYPE_LABELS,
  STORAGE_BUCKET,
  STUDIO_AMENITIES,
  STUDIO_TYPES,
  TRADE_METHOD_LABELS,
} from '@/lib/constants';
import type {
  GearCondition,
  ListingType,
  StudioRentalType,
  TradeMethod,
} from '@/types/database';

export function ListingForm({ defaultRegion }: { defaultRegion?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<ListingType>('gear');
  const [files, setFiles] = useState<File[]>([]);

  // 공통 필드
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [region, setRegion] = useState(defaultRegion ?? '');
  const [description, setDescription] = useState('');
  const [negotiable, setNegotiable] = useState(false);

  // 기기 필드
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [condition, setCondition] = useState<GearCondition>('used');
  const [tradeMethod, setTradeMethod] = useState<TradeMethod>('both');

  // 스튜디오 필드
  const [studioType, setStudioType] = useState('');
  const [rentalType, setRentalType] = useState<StudioRentalType>('hourly');
  const [hourlyPrice, setHourlyPrice] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [addressDetail, setAddressDetail] = useState('');

  function toggleAmenity(a: string) {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return toast.error('제목을 입력해주세요.');
    if (type === 'gear' && !category) return toast.error('카테고리를 선택해주세요.');
    if (type === 'studio' && !studioType) return toast.error('스튜디오 유형을 선택해주세요.');

    setLoading(true);
    const supabase = createClient();
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('로그인이 필요합니다.');

      // 1) 매물 본체 생성
      const { data: listing, error: listingErr } = await supabase
        .from('listings')
        .insert({
          seller_id: user.id,
          type,
          title: title.trim(),
          description: description.trim(),
          price: Number(price) || 0,
          region: region || null,
          is_negotiable: negotiable,
        })
        .select('id')
        .single();
      if (listingErr) throw listingErr;
      const listingId = listing.id as string;

      // 2) 상세 정보 생성
      if (type === 'gear') {
        const { error } = await supabase.from('gear_details').insert({
          listing_id: listingId,
          category,
          brand: brand || null,
          model: model || null,
          condition,
          trade_method: tradeMethod,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.from('studio_details').insert({
          listing_id: listingId,
          studio_type: studioType,
          rental_type: rentalType,
          hourly_price: hourlyPrice ? Number(hourlyPrice) : null,
          amenities,
          address_detail: addressDetail || null,
        });
        if (error) throw error;
      }

      // 3) 이미지 업로드 → listing_images 등록
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = file.name.split('.').pop() ?? 'jpg';
        const path = `${user.id}/${listingId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, file, { cacheControl: '3600', upsert: false });
        if (uploadErr) throw uploadErr;

        const { error: imgErr } = await supabase
          .from('listing_images')
          .insert({ listing_id: listingId, storage_path: path, sort_order: i });
        if (imgErr) throw imgErr;
      }

      toast.success('매물이 등록되었습니다.');
      router.push(`/listings/${listingId}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '등록에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 타입 선택 */}
      <div className="grid grid-cols-2 gap-2">
        {(['gear', 'studio'] as ListingType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={cn(
              'rounded-lg border py-3 text-sm font-medium',
              type === t
                ? 'border-primary bg-primary/5 text-primary'
                : 'text-muted-foreground',
            )}
          >
            {t === 'gear' ? '음향기기' : '스튜디오'}
          </button>
        ))}
      </div>

      {/* 사진 */}
      <div className="space-y-2">
        <Label>사진</Label>
        <ImageUploader files={files} onChange={setFiles} />
      </div>

      {/* 제목 */}
      <Field label="제목">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예) Universal Audio Apollo Twin X"
          required
        />
      </Field>

      {/* 가격 */}
      <Field label={type === 'studio' ? '대표 가격(원)' : '판매가(원)'}>
        <Input
          type="number"
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0 입력 시 나눔"
        />
        <label className="text-muted-foreground mt-2 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={negotiable}
            onChange={(e) => setNegotiable(e.target.checked)}
          />
          가격 제안 받기
        </label>
      </Field>

      {/* 지역 */}
      <Field label="거래 지역">
        <Select
          value={region || 'none'}
          onValueChange={(v: unknown) => setRegion(v && v !== 'none' ? String(v) : '')}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="지역 선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">선택 안 함</SelectItem>
            {REGIONS.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {/* 타입별 상세 */}
      {type === 'gear' ? (
        <>
          <Field label="카테고리">
            <Select value={category} onValueChange={(v: unknown) => setCategory(String(v ?? ''))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="카테고리 선택" />
              </SelectTrigger>
              <SelectContent>
                {GEAR_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="브랜드">
              <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="UA" />
            </Field>
            <Field label="모델명">
              <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Apollo Twin X" />
            </Field>
          </div>
          <Field label="상태">
            <Select value={condition} onValueChange={(v: unknown) => setCondition(v as GearCondition)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CONDITION_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="거래 방법">
            <Select value={tradeMethod} onValueChange={(v: unknown) => setTradeMethod(v as TradeMethod)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TRADE_METHOD_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </>
      ) : (
        <>
          <Field label="스튜디오 유형">
            <Select value={studioType} onValueChange={(v: unknown) => setStudioType(String(v ?? ''))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="유형 선택" />
              </SelectTrigger>
              <SelectContent>
                {STUDIO_TYPES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="이용 방식">
            <Select value={rentalType} onValueChange={(v: unknown) => setRentalType(v as StudioRentalType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(RENTAL_TYPE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="시간당 요금(원)">
            <Input
              type="number"
              inputMode="numeric"
              value={hourlyPrice}
              onChange={(e) => setHourlyPrice(e.target.value)}
              placeholder="예) 30000"
            />
          </Field>
          <Field label="상세 위치">
            <Input
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="예) 서울 마포구 합정동"
            />
          </Field>
          <Field label="편의시설">
            <div className="flex flex-wrap gap-2">
              {STUDIO_AMENITIES.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-sm',
                    amenities.includes(a)
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'text-muted-foreground',
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
          </Field>
        </>
      )}

      {/* 설명 */}
      <Field label="설명">
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="구매 시기, 사용감, 하자 여부, 구성품 등을 자세히 적어주세요."
          rows={6}
        />
      </Field>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? '등록 중…' : '등록하기'}
      </Button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
