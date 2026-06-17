// Storage 경로 → 공개 URL 변환 유틸 (public 버킷 기준)
import { STORAGE_BUCKET } from '@/lib/constants';

export function getPublicImageUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  return `${base}/storage/v1/object/public/${STORAGE_BUCKET}/${storagePath}`;
}
