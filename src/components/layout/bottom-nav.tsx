'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Heart, PlusCircle, MessageCircle, User } from 'lucide-react';
import { cn } from '@/lib/utils';

// 모바일 하단 탭 네비게이션
const items = [
  { href: '/', label: '홈', icon: Home },
  { href: '/favorites', label: '찜', icon: Heart },
  { href: '/listings/new', label: '판매', icon: PlusCircle },
  { href: '/chats', label: '채팅', icon: MessageCircle },
  { href: '/settings', label: '내정보', icon: User },
];

export function BottomNav({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname();

  return (
    <nav className="bg-background/95 fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-lg items-center border-t backdrop-blur">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        // 로그인 필요한 탭은 비로그인 시 로그인 페이지로
        const needsAuth = href !== '/' && href !== '/favorites';
        const target = !isLoggedIn && needsAuth ? `/login?redirect=${href}` : href;
        return (
          <Link
            key={href}
            href={target}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px]',
              active ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            <Icon className={cn('size-5', href === '/listings/new' && 'size-6')} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
