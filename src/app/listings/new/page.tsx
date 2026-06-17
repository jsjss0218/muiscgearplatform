import { redirect } from 'next/navigation';
import { getCurrentProfile, isSupabaseConfigured } from '@/lib/data';
import { ListingForm } from '@/components/listings/listing-form';

export const dynamic = 'force-dynamic';

export default async function NewListingPage() {
  // 환경변수 미설정 안내
  if (!isSupabaseConfigured()) {
    return (
      <div className="px-4 py-10 text-center text-sm text-muted-foreground">
        Supabase 환경변수를 설정하면 매물을 등록할 수 있습니다.
      </div>
    );
  }

  const profile = await getCurrentProfile();
  if (!profile) redirect('/login?redirect=/listings/new');
  // 휴대폰 본인인증 게이트
  if (!profile.phone_verified) redirect('/verify-phone?redirect=/listings/new');

  return (
    <div className="px-4 py-4">
      <h1 className="mb-4 text-lg font-semibold">매물 등록</h1>
      <ListingForm defaultRegion={profile.region ?? undefined} />
    </div>
  );
}
