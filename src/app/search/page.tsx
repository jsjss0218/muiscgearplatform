import { redirect } from 'next/navigation';

// 검색은 홈의 필터/검색 UI를 그대로 사용한다.
export default function SearchPage() {
  redirect('/');
}
