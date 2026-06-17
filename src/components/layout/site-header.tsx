import Link from 'next/link';
import { Bell, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { UserProfile } from '@/types/database';

// 상단 헤더 (로고 + 검색 + 프로필)
export function SiteHeader({ profile }: { profile: UserProfile | null }) {
  return (
    <header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-1.5 font-bold tracking-tight">
          <span className="text-primary text-lg">🎧 사운드마켓</span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/search"
            aria-label="검색"
            className="hover:bg-muted grid size-9 place-items-center rounded-full"
          >
            <Search className="size-5" />
          </Link>
          <Link
            href="/chats"
            aria-label="알림"
            className="hover:bg-muted grid size-9 place-items-center rounded-full"
          >
            <Bell className="size-5" />
          </Link>
          <Link href={profile ? '/settings' : '/login'} aria-label="프로필">
            <Avatar className="size-8">
              <AvatarImage src={profile?.avatar_url ?? undefined} />
              <AvatarFallback className="text-xs">
                {profile?.nickname?.slice(0, 2) ?? '로그인'}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  );
}
