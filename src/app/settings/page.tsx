import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChevronRight, ShieldAlert, ShieldCheck, Star } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { LogoutButton } from '@/components/auth/logout-button';
import { getCurrentProfile, isSupabaseConfigured } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="text-muted-foreground px-4 py-10 text-center text-sm">
        Supabase 환경변수를 설정하면 내 정보를 볼 수 있습니다.
      </div>
    );
  }

  const profile = await getCurrentProfile();
  if (!profile) redirect('/login?redirect=/settings');

  return (
    <div className="px-4 py-5">
      {/* 프로필 */}
      <div className="flex items-center gap-3">
        <Avatar className="size-14">
          <AvatarImage src={profile.avatar_url ?? undefined} />
          <AvatarFallback>{profile.nickname.slice(0, 2)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-lg font-semibold">{profile.nickname}</p>
          <p className="text-muted-foreground flex items-center gap-1 text-sm">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {profile.rating_avg} ({profile.rating_count}개 후기)
          </p>
        </div>
      </div>

      {/* 본인인증 상태 */}
      <div className="mt-5 rounded-lg border p-3">
        {profile.phone_verified ? (
          <p className="flex items-center gap-2 text-sm text-emerald-600">
            <ShieldCheck className="size-4" />
            휴대폰 본인인증 완료
          </p>
        ) : (
          <Link href="/verify-phone" className="flex items-center gap-2 text-sm text-amber-600">
            <ShieldAlert className="size-4" />
            휴대폰 본인인증이 필요합니다
            <ChevronRight className="ml-auto size-4" />
          </Link>
        )}
      </div>

      <Separator className="my-5" />

      <nav className="space-y-1 text-sm">
        <Link href="/favorites" className="hover:bg-muted flex items-center rounded-md px-2 py-3">
          찜한 매물
          <ChevronRight className="ml-auto size-4" />
        </Link>
        <Link href="/chats" className="hover:bg-muted flex items-center rounded-md px-2 py-3">
          내 채팅
          <ChevronRight className="ml-auto size-4" />
        </Link>
        <Link href="/listings/new" className="hover:bg-muted flex items-center rounded-md px-2 py-3">
          매물 등록
          <ChevronRight className="ml-auto size-4" />
        </Link>
      </nav>

      <Separator className="my-5" />

      <LogoutButton />
    </div>
  );
}
