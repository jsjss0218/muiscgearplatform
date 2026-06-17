import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/utils/supabase/config";

// 앱과 Supabase 설정 상태를 확인하는 헬스 체크 엔드포인트
export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "muiscgearplatform",
    supabaseConfigured: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
}
