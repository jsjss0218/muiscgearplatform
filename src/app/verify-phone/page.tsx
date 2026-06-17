'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// 휴대폰 본인인증 게이트
// 1) 로그인 사용자가 휴대폰 번호 입력 → OTP 발송(updateUser)
// 2) 받은 코드 입력 → verifyOtp(type: 'phone_change')
// 3) sync_phone_verification RPC 로 프로필 phone_verified 동기화(위변조 불가)
function VerifyPhoneInner() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get('redirect') ?? '/';
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  // 국내 번호 → E.164 (+82) 변환
  function toE164(input: string): string {
    const digits = input.replace(/[^0-9]/g, '');
    if (digits.startsWith('0')) return `+82${digits.slice(1)}`;
    if (input.startsWith('+')) return input;
    return `+82${digits}`;
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ phone: toE164(phone) });
      if (error) throw error;
      toast.success('인증번호를 발송했습니다.');
      setStep('otp');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '발송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        phone: toE164(phone),
        token: code,
        type: 'phone_change',
      });
      if (error) throw error;

      // 실제 인증 상태를 프로필에 반영
      const { data: verified, error: rpcError } = await supabase.rpc('sync_phone_verification');
      if (rpcError) throw rpcError;
      if (!verified) throw new Error('인증 상태 확인에 실패했습니다.');

      toast.success('본인인증이 완료되었습니다.');
      router.push(redirect);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '인증에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-4 py-10">
      <Card>
        <CardHeader className="items-center text-center">
          <ShieldCheck className="text-primary size-10" />
          <CardTitle>휴대폰 본인인증</CardTitle>
          <CardDescription>
            안전한 거래를 위해 휴대폰 인증이 필요합니다. 인증 후 매물 등록과 채팅을
            이용할 수 있어요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'phone' ? (
            <form onSubmit={sendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="phone">휴대폰 번호</Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-1234-5678"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '발송 중…' : '인증번호 받기'}
              </Button>
            </form>
          ) : (
            <form onSubmit={verify} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="code">인증번호</Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="6자리 숫자"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '확인 중…' : '인증 완료'}
              </Button>
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-muted-foreground w-full text-center text-sm underline"
              >
                번호 다시 입력
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifyPhonePage() {
  return (
    <Suspense fallback={null}>
      <VerifyPhoneInner />
    </Suspense>
  );
}
