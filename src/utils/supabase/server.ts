import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "./config";

// 서버 컴포넌트/라우트 핸들러에서 사용하는 Supabase 클라이언트를 생성한다.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // 서버 컴포넌트에서 set 이 호출되면 무시한다.
          // (미들웨어에서 세션을 갱신하는 경우 정상 동작한다.)
        }
      },
    },
  });
}
