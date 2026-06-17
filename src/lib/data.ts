// 서버 컴포넌트에서 사용하는 데이터 조회 헬퍼
import { createClient } from '@/lib/supabase/server';
import type {
  ListingType,
  ListingWithRelations,
  UserProfile,
} from '@/types/database';

// Supabase 환경변수 설정 여부 (미설정 시 데모 모드로 빈 데이터 반환)
export function isSupabaseConfigured(): boolean {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// 현재 로그인 사용자의 프로필 (없으면 null)
export async function getCurrentProfile(): Promise<UserProfile | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return (data as UserProfile) ?? null;
}

export interface ListingFilters {
  type?: ListingType;
  q?: string; // 검색어
  category?: string; // 기기 카테고리
  region?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'latest' | 'price_asc' | 'price_desc';
}

// 매물 목록 조회 (필터/검색/정렬 적용)
export async function getListings(filters: ListingFilters): Promise<ListingWithRelations[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();

  let query = supabase
    .from('listings')
    .select(
      `*,
       seller:users!listings_seller_id_fkey (id, nickname, avatar_url, region, rating_avg, rating_count),
       gear_details (*),
       studio_details (*),
       listing_images (id, storage_path, sort_order)`,
    )
    .eq('status', 'active');

  if (filters.type) query = query.eq('type', filters.type);
  if (filters.region) query = query.eq('region', filters.region);
  if (filters.q) query = query.ilike('title', `%${filters.q}%`);
  if (typeof filters.minPrice === 'number') query = query.gte('price', filters.minPrice);
  if (typeof filters.maxPrice === 'number') query = query.lte('price', filters.maxPrice);

  switch (filters.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  query = query.limit(60);

  const { data, error } = await query;
  if (error) {
    console.error('getListings error:', error.message);
    return [];
  }

  let rows = (data ?? []) as unknown as ListingWithRelations[];

  // 카테고리 필터는 조인된 gear_details 기준으로 후처리 (gear 타입에만 적용)
  if (filters.category) {
    rows = rows.filter((l) => l.gear_details?.category === filters.category);
  }

  return rows;
}

// 매물 상세 조회
export async function getListingById(id: string): Promise<ListingWithRelations | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('listings')
    .select(
      `*,
       seller:users!listings_seller_id_fkey (id, nickname, avatar_url, region, rating_avg, rating_count),
       gear_details (*),
       studio_details (*),
       listing_images (id, storage_path, sort_order)`,
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getListingById error:', error.message);
    return null;
  }
  return (data as unknown as ListingWithRelations) ?? null;
}
