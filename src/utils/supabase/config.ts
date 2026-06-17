// Supabase 연결 설정값을 한 곳에서 관리한다.
// 실제 값이 없으면 빌드/개발이 깨지지 않도록 안전한 placeholder 로 대체한다.
const PLACEHOLDER_URL = "https://placeholder.supabase.co";
const PLACEHOLDER_ANON_KEY = "public-anon-key-placeholder";

export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? PLACEHOLDER_URL;

export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? PLACEHOLDER_ANON_KEY;

// 실제 Supabase 자격 증명이 환경 변수에 설정되어 있는지 여부.
export const isSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
