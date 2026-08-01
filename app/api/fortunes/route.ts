import { NextResponse } from "next/server";
import { getSupabase, TABLE } from "../../lib/supabaseServer";

const MAX_RECORDS = 50;

/** Supabase 미설정 시 클라이언트가 로컬 저장으로만 동작하도록 알린다 */
function notConfigured() {
  return NextResponse.json({ configured: false, records: [] });
}

/**
 * 테이블 컬럼은 날짜·이름·운세 내용 셋뿐이라, 운세 종류는
 * 내용 앞에 "[오늘의 운세] ..." 형태로 붙여 저장하고 읽을 때 떼어낸다.
 */
function typePrefix(label: string) {
  return `[${label}] `;
}

/** GET /api/fortunes?name=홍길동&label=타로 — 이름별 기록 최신순 조회 */
export async function GET(request: Request) {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");
  const label = searchParams.get("label");
  if (!name) {
    return NextResponse.json({ error: "name이 필요합니다" }, { status: 400 });
  }

  let query = supabase
    .from(TABLE)
    .select("id, drawn_at, name, content")
    .eq("name", name)
    .order("drawn_at", { ascending: false })
    .limit(MAX_RECORDS);

  // 특정 운세 종류만 볼 때는 내용 앞머리로 걸러낸다
  if (label) {
    query = query.like("content", `${typePrefix(label)}%`);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    configured: true,
    records: (data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      content: r.content as string,
      at: new Date(r.drawn_at as string).getTime(),
    })),
  });
}

/** POST /api/fortunes — 뽑은 운세 한 건 저장 */
export async function POST(request: Request) {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청 형식" }, { status: 400 });
  }

  const { id, name, content, at } = body;
  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    typeof content !== "string" ||
    !name.trim() ||
    !content.trim()
  ) {
    return NextResponse.json({ error: "필수 항목이 빠졌습니다" }, { status: 400 });
  }

  const { error } = await supabase.from(TABLE).upsert(
    {
      id,
      name: name.trim().slice(0, 40),
      content: content.slice(0, 500),
      drawn_at: new Date(typeof at === "number" ? at : Date.now()).toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ configured: true, ok: true });
}

/** DELETE /api/fortunes?name=홍길동&label=타로 — 기록 삭제 (종류 생략 시 전체) */
export async function DELETE(request: Request) {
  const supabase = getSupabase();
  if (!supabase) return notConfigured();

  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");
  const label = searchParams.get("label");
  if (!name) {
    return NextResponse.json({ error: "name이 필요합니다" }, { status: 400 });
  }

  let query = supabase.from(TABLE).delete().eq("name", name);
  if (label) {
    query = query.like("content", `${typePrefix(label)}%`);
  }

  const { error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ configured: true, ok: true });
}
