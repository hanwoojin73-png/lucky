import { NextResponse } from "next/server";
import { SupabaseClient } from "@supabase/supabase-js";
import { getSupabase, TABLE } from "../../lib/supabaseServer";

const MAX_RECORDS = 50;

/** Supabase 미설정 시 클라이언트가 로컬 저장으로만 동작하도록 알린다 */
function notConfigured() {
  return NextResponse.json({ configured: false, authenticated: false, records: [] });
}

/** 로그인하지 않은 요청 — 운세는 그대로 쓰되 기록은 로컬에만 남는다 */
function notAuthenticated() {
  return NextResponse.json({ configured: true, authenticated: false, records: [] });
}

/**
 * 테이블 컬럼은 날짜·이름·운세 내용 셋뿐이라, 운세 종류는
 * 내용 앞에 "[오늘의 운세] ..." 형태로 붙여 저장하고 읽을 때 떼어낸다.
 */
function typePrefix(label: string) {
  return `[${label}] `;
}

/**
 * 요청의 Bearer 토큰을 검증해 사용자 이메일을 얻는다.
 * 클라이언트가 보낸 이름을 믿지 않고 토큰에서 직접 꺼내므로,
 * 남의 이름으로 기록을 쓰거나 읽을 수 없다.
 */
async function getUserEmail(
  supabase: SupabaseClient,
  request: Request
): Promise<string | null> {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user?.email) return null;
  return data.user.email;
}

/** GET /api/fortunes?label=타로 — 로그인한 계정의 기록을 최신순 조회 */
export async function GET(request: Request) {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const email = await getUserEmail(supabase, request);
  if (!email) return notAuthenticated();

  const label = new URL(request.url).searchParams.get("label");

  let query = supabase
    .from(TABLE)
    .select("id, drawn_at, name, content")
    .eq("name", email)
    .order("drawn_at", { ascending: false })
    .limit(MAX_RECORDS);

  // 특정 운세 종류만 볼 때는 내용 앞머리로 걸러낸다
  if (label) query = query.like("content", `${typePrefix(label)}%`);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    configured: true,
    authenticated: true,
    records: (data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      content: r.content as string,
      at: new Date(r.drawn_at as string).getTime(),
    })),
  });
}

/** POST /api/fortunes — 뽑은 운세 한 건 저장 (로그인 필요) */
export async function POST(request: Request) {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const email = await getUserEmail(supabase, request);
  if (!email) return notAuthenticated();

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식" }, { status: 400 });
  }

  const { id, content, at } = body;
  if (typeof id !== "string" || typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "필수 항목이 빠졌습니다" }, { status: 400 });
  }

  const { error } = await supabase.from(TABLE).upsert(
    {
      id,
      name: email, // 토큰에서 얻은 값만 사용
      content: content.slice(0, 500),
      drawn_at: new Date(typeof at === "number" ? at : Date.now()).toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ configured: true, authenticated: true, ok: true });
}

/** DELETE /api/fortunes?label=타로 — 내 기록 삭제 (종류 생략 시 전체) */
export async function DELETE(request: Request) {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const email = await getUserEmail(supabase, request);
  if (!email) return notAuthenticated();

  const label = new URL(request.url).searchParams.get("label");

  let query = supabase.from(TABLE).delete().eq("name", email);
  if (label) query = query.like("content", `${typePrefix(label)}%`);

  const { error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ configured: true, authenticated: true, ok: true });
}
