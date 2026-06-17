// 가격/시간 포맷 유틸

import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

// 가격을 "1,200,000원" 형태로
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`;
}

// 가격을 "120만원" 같은 축약형으로 (목록 카드용)
export function formatPriceShort(price: number): string {
  if (price === 0) return '나눔';
  if (price >= 100_000_000) return `${(price / 100_000_000).toFixed(1).replace(/\.0$/, '')}억`;
  if (price >= 10_000) return `${Math.floor(price / 10_000).toLocaleString('ko-KR')}만원`;
  return `${price.toLocaleString('ko-KR')}원`;
}

// "3시간 전" 같은 상대 시간
export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ko });
}

// 채팅 시간 표시 (오늘이면 시:분, 아니면 날짜)
export function formatChatTime(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) {
    return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}
