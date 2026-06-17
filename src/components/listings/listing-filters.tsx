'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  GEAR_CATEGORIES,
  PRICE_RANGES,
  REGIONS,
} from '@/lib/constants';
import type { ListingType } from '@/types/database';

// 매물 목록 상단 검색/카테고리/가격/지역 필터
export function ListingFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [showMore, setShowMore] = useState(false);
  const [q, setQ] = useState(params.get('q') ?? '');

  const type = (params.get('type') as ListingType | null) ?? undefined;
  const category = params.get('category') ?? '';
  const region = params.get('region') ?? '';
  const priceIdx = params.get('price') ?? '0';
  const sort = params.get('sort') ?? 'latest';

  // 쿼리스트링 갱신 헬퍼
  function update(next: Record<string, string | undefined>) {
    const sp = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (!v) sp.delete(k);
      else sp.set(k, v);
    });
    startTransition(() => router.push(`/?${sp.toString()}`));
  }

  const typeTabs: { key: ListingType | 'all'; label: string }[] = [
    { key: 'all', label: '전체' },
    { key: 'gear', label: '음향기기' },
    { key: 'studio', label: '스튜디오' },
  ];

  return (
    <div className="bg-background sticky top-14 z-10 space-y-3 border-b px-4 py-3">
      {/* 검색창 */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: q || undefined });
        }}
        className="relative"
      >
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="브랜드, 모델명, 스튜디오 검색"
          className="bg-muted/50 pl-9"
        />
      </form>

      {/* 타입 탭 */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {typeTabs.map((t) => {
            const active = (type ?? 'all') === t.key;
            return (
              <button
                key={t.key}
                onClick={() => update({ type: t.key === 'all' ? undefined : t.key })}
                className={cn(
                  'rounded-full px-3 py-1 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto gap-1"
          onClick={() => setShowMore((v) => !v)}
        >
          <SlidersHorizontal className="size-4" />
          필터
        </Button>
      </div>

      {/* 상세 필터 */}
      {showMore && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Select
            value={region || 'all'}
            onValueChange={(v: unknown) =>
              update({ region: v && v !== 'all' ? String(v) : undefined })
            }
          >
            <SelectTrigger size="sm" className="w-full">
              <SelectValue placeholder="지역" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체 지역</SelectItem>
              {REGIONS.map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={priceIdx}
            onValueChange={(v: unknown) =>
              update({ price: v && v !== '0' ? String(v) : undefined })
            }
          >
            <SelectTrigger size="sm" className="w-full">
              <SelectValue placeholder="가격" />
            </SelectTrigger>
            <SelectContent>
              {PRICE_RANGES.map((p, i) => (
                <SelectItem key={p.label} value={String(i)}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(type ?? 'gear') === 'gear' && (
            <Select
              value={category || 'all'}
              onValueChange={(v: unknown) =>
                update({ category: v && v !== 'all' ? String(v) : undefined })
              }
            >
              <SelectTrigger size="sm" className="w-full">
                <SelectValue placeholder="카테고리" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 카테고리</SelectItem>
                {GEAR_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select value={sort} onValueChange={(v: unknown) => update({ sort: String(v) })}>
            <SelectTrigger size="sm" className="w-full">
              <SelectValue placeholder="정렬" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">최신순</SelectItem>
              <SelectItem value="price_asc">낮은 가격순</SelectItem>
              <SelectItem value="price_desc">높은 가격순</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {isPending && <p className="text-muted-foreground text-xs">불러오는 중…</p>}
    </div>
  );
}
