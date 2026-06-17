'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getPublicImageUrl } from '@/lib/storage';
import { cn } from '@/lib/utils';

// 매물 상세 이미지 갤러리 (가로 스와이프 + 인디케이터)
export function ImageGallery({ paths, title }: { paths: string[]; title: string }) {
  const [active, setActive] = useState(0);

  if (paths.length === 0) {
    return (
      <div className="bg-muted text-muted-foreground grid aspect-square place-items-center">
        <ImageOff className="size-10" />
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        className="flex aspect-square w-full snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => {
          const el = e.currentTarget;
          setActive(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {paths.map((p, i) => (
          <div key={p} className="relative aspect-square w-full shrink-0 snap-center">
            <Image
              src={getPublicImageUrl(p)}
              alt={`${title} ${i + 1}`}
              fill
              sizes="(max-width: 512px) 100vw, 512px"
              className="object-cover"
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      {paths.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {paths.map((p, i) => (
            <span
              key={p}
              className={cn(
                'size-1.5 rounded-full bg-white/60 transition-all',
                i === active && 'w-4 bg-white',
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
