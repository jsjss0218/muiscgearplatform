// 카테고리/지역/상태 등 화면 전반에서 쓰는 상수 정의

import type {
  GearCondition,
  ListingStatus,
  StudioRentalType,
  TradeMethod,
} from '@/types/database';

// 음향기기 카테고리
export const GEAR_CATEGORIES = [
  '오디오 인터페이스',
  '마이크',
  '모니터 스피커',
  '헤드폰/이어폰',
  '믹서/콘솔',
  '신디사이저/건반',
  '아웃보드/이펙터',
  '기타/베이스',
  'DJ 장비',
  '케이블/액세서리',
  '기타',
] as const;

// 스튜디오 유형
export const STUDIO_TYPES = [
  '녹음실',
  '연습실',
  '믹싱/마스터링',
  '리허설룸',
  '라이브룸',
  '기타',
] as const;

// 스튜디오 편의시설
export const STUDIO_AMENITIES = [
  '방음부스',
  '모니터링 시스템',
  '에어컨/난방',
  '주차 가능',
  '24시간 운영',
  '대기실',
  '악기 대여',
  '엔지니어 상주',
] as const;

// 전국 시/도 (지역 필터)
export const REGIONS = [
  '서울',
  '경기',
  '인천',
  '부산',
  '대구',
  '대전',
  '광주',
  '울산',
  '세종',
  '강원',
  '충북',
  '충남',
  '전북',
  '전남',
  '경북',
  '경남',
  '제주',
] as const;

export const CONDITION_LABELS: Record<GearCondition, string> = {
  new: '새 제품',
  like_new: '거의 새것',
  used: '사용감 있음',
  for_parts: '고장/부품용',
};

export const TRADE_METHOD_LABELS: Record<TradeMethod, string> = {
  direct: '직거래',
  delivery: '택배',
  both: '직거래/택배',
};

export const RENTAL_TYPE_LABELS: Record<StudioRentalType, string> = {
  hourly: '시간제',
  monthly: '월세',
  transfer: '양도',
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  active: '판매중',
  reserved: '예약중',
  sold: '거래완료',
  hidden: '숨김',
};

// 가격 필터 프리셋 (원)
export const PRICE_RANGES = [
  { label: '전체', min: undefined, max: undefined },
  { label: '10만원 이하', min: undefined, max: 100_000 },
  { label: '10~50만원', min: 100_000, max: 500_000 },
  { label: '50~100만원', min: 500_000, max: 1_000_000 },
  { label: '100~300만원', min: 1_000_000, max: 3_000_000 },
  { label: '300만원 이상', min: 3_000_000, max: undefined },
] as const;

export const STORAGE_BUCKET = 'listing-images';
export const MAX_IMAGES = 10; // 매물당 최대 이미지 수
