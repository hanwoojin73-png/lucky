import "server-only";

import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * 비밀 키를 쓰는 서버 전용 Supabase 클라이언트.
 * 이 모듈은 라우트 핸들러 등 서버에서만 import 해야 한다.
 * (server-only 패키지가 클라이언트 번들에 섞이면 빌드를 실패시킨다)
 */
let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  // NEXT_PUBLIC_ 변수는 빌드 시점에 번들로 박혀 런타임 변경이 안 되므로
  // 서버 전용 SUPABASE_URL 을 우선 쓴다 (없으면 공개 변수로 폴백).
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  // 아직 설정 전이면 null 을 돌려주고, 호출부는 로컬 저장으로만 동작한다
  if (!url || !secret || url.includes("YOUR-PROJECT-REF")) return null;

  if (!cached) {
    cached = createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}

export const TABLE = "fortunes";
