import "server-only";

import { getSupabase, TABLE } from "./supabaseServer";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * 한국 시간 기준 오늘 자정을 UTC ISO 문자열로 돌려준다.
 * 서버 타임존이 무엇이든 같은 결과가 나오도록 오프셋으로 직접 계산한다.
 */
function startOfTodayKST(): string {
  const kstNow = new Date(Date.now() + KST_OFFSET_MS);
  const midnightUtcMs =
    Date.UTC(kstNow.getUTCFullYear(), kstNow.getUTCMonth(), kstNow.getUTCDate()) -
    KST_OFFSET_MS;
  return new Date(midnightUtcMs).toISOString();
}

/**
 * 오늘 뽑힌 운세 기록 수.
 * Supabase 가 아직 연결되지 않았으면 null 을 돌려주고, 화면에서는 안내 문구를 보여준다.
 */
export async function getTodayCount(): Promise<number | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { count, error } = await supabase
    .from(TABLE)
    .select("*", { count: "exact", head: true })
    .gte("drawn_at", startOfTodayKST());

  if (error) return null;
  return count ?? 0;
}
