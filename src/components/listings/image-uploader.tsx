'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { MAX_IMAGES } from '@/lib/constants';
import { cn } from '@/lib/utils';

// 등록 폼용 다중 이미지 선택/미리보기 (실제 업로드는 폼 제출 시 수행)
export function ImageUploader({
  files,
  onChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    const merged = [...files, ...selected].slice(0, MAX_IMAGES);
    onChange(merged);
    if (inputRef.current) inputRef.current.value = '';
  }

  function removeAt(index: number) {
    onChange(files.filter((_, i) => i !== index));
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="text-muted-foreground hover:bg-muted flex size-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-xs"
      >
        <Camera className="size-5" />
        <span>
          {files.length}/{MAX_IMAGES}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleSelect}
      />

      {files.map((file, i) => (
        <div
          key={`${file.name}-${i}`}
          className="relative size-20 shrink-0 overflow-hidden rounded-lg border"
        >
          <Image
            src={URL.createObjectURL(file)}
            alt={`업로드 이미지 ${i + 1}`}
            fill
            sizes="80px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={() => removeAt(i)}
            className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-full bg-black/60 text-white"
            aria-label="이미지 삭제"
          >
            <X className="size-3" />
          </button>
          {i === 0 && (
            <span
              className={cn(
                'absolute bottom-0 left-0 bg-black/60 px-1 py-0.5 text-[9px] text-white',
              )}
            >
              대표
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
