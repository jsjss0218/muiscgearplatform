import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./config";

// 브라우저(클라이언트 컴포넌트)에서 사용하는 Supabase 클라이언트를 생성한다.
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
