import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { SiteHeader } from '@/components/layout/site-header';
import { BottomNav } from '@/components/layout/bottom-nav';
import { getCurrentProfile } from '@/lib/data';

const geistSans = Geist({
  variable: '--font-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '사운드마켓 | 음향기기·스튜디오 중고거래',
  description:
    '오디오 인터페이스, 마이크, 모니터 스피커부터 녹음 스튜디오까지 — 신뢰할 수 있는 음향 전문 중고거래 마켓플레이스',
};

// 모바일 우선: 뷰포트 설정
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#ffffff',
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // 헤더/하단탭에서 로그인 상태 및 본인인증 여부 표시에 사용
  const profile = await getCurrentProfile();

  return (
    <html lang="ko" className={`${geistSans.variable} h-full antialiased`}>
      <body className="bg-muted/30 min-h-full">
        {/* 모바일 우선: 최대 너비 컨테이너 가운데 정렬 */}
        <div className="bg-background mx-auto flex min-h-dvh w-full max-w-lg flex-col shadow-sm">
          <SiteHeader profile={profile} />
          <main className="flex-1 pb-16">{children}</main>
          <BottomNav isLoggedIn={!!profile} />
        </div>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
