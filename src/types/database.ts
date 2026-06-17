// Supabase 데이터베이스 타입 정의 (마이그레이션 스키마와 1:1 대응)
// 운영 시에는 `supabase gen types typescript` 로 자동 생성하여 대체하는 것을 권장한다.

export type ListingType = 'gear' | 'studio';
export type ListingStatus = 'active' | 'reserved' | 'sold' | 'hidden';
export type GearCondition = 'new' | 'like_new' | 'used' | 'for_parts';
export type TradeMethod = 'direct' | 'delivery' | 'both';
export type StudioRentalType = 'hourly' | 'monthly' | 'transfer';
export type ReportTarget = 'listing' | 'user' | 'message';
export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed';

export interface UserProfile {
  id: string;
  email: string | null;
  nickname: string;
  avatar_url: string | null;
  phone: string | null;
  phone_verified: boolean;
  region: string | null;
  bio: string | null;
  rating_avg: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  type: ListingType;
  title: string;
  description: string;
  price: number;
  region: string | null;
  status: ListingStatus;
  view_count: number;
  is_negotiable: boolean;
  created_at: string;
  updated_at: string;
}

export interface GearDetails {
  listing_id: string;
  category: string;
  brand: string | null;
  model: string | null;
  condition: GearCondition;
  purchase_year: number | null;
  has_box: boolean;
  trade_method: TradeMethod;
}

export interface StudioDetails {
  listing_id: string;
  studio_type: string;
  rental_type: StudioRentalType;
  area_m2: number | null;
  hourly_price: number | null;
  monthly_price: number | null;
  amenities: string[];
  address_detail: string | null;
  available_from: string | null;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  storage_path: string;
  sort_order: number;
  created_at: string;
}

export interface Chat {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message: string | null;
  last_message_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
}

export interface Favorite {
  user_id: string;
  listing_id: string;
  created_at: string;
}

export interface Review {
  id: string;
  listing_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_type: ReportTarget;
  target_id: string;
  reason: string;
  detail: string | null;
  status: ReportStatus;
  created_at: string;
}

// 조인된 형태(목록/상세 화면에서 사용)
export interface ListingWithRelations extends Listing {
  seller?: Pick<UserProfile, 'id' | 'nickname' | 'avatar_url' | 'region' | 'rating_avg' | 'rating_count'> | null;
  gear_details?: GearDetails | null;
  studio_details?: StudioDetails | null;
  listing_images?: ListingImage[];
}
