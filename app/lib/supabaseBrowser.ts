"use client";

import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * 브라우저용 Supabase 클라이언트 — 로그인 처리에만 쓴다.
 * 공개 키만 사용하며, 운세 기록 읽기·쓰기는 여전히 서버 라우트를 거친다.
 */
let cached: SupabaseClient | null | undefined;

export function getBrowserSupabase(): SupabaseClient | null {
  if (cached !== undefined) return cached;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  cached =
    url && key && !url.includes("YOUR-PROJECT-REF")
      ? createClient(url, key, {
          auth: { persistSession: true, autoRefreshToken: true },
        })
      : null;

  return cached;
}
