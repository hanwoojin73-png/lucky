"use client";

import { useCallback, useEffect, useState } from "react";

export type FortuneType =
  | "today"
  | "saju"
  | "tarot"
  | "ziwei"
  | "zodiac"
  | "animal"
  | "match";

export type FortuneRecord = {
  id: string;
  type: FortuneType;
  at: number; // 뽑은 시각 (epoch ms)
  summary: string; // 뽑은 운세
  name: string; // 뽑은 사람
};

export const TYPE_LABELS: Record<FortuneType, string> = {
  today: "오늘의 운세",
  saju: "사주팔자",
  tarot: "타로",
  ziwei: "자미두수",
  zodiac: "별자리",
  animal: "띠 운세",
  match: "궁합",
};

/** 라벨 → 종류 역방향 표 (서버에 저장된 "[타로] ..." 앞머리를 되돌릴 때 쓴다) */
const LABEL_TO_TYPE = Object.entries(TYPE_LABELS).reduce<Record<string, FortuneType>>(
  (acc, [type, label]) => {
    acc[label] = type as FortuneType;
    return acc;
  },
  {}
);

/** 서버 동기화 상태 — 표 아래 안내 문구에 쓴다 */
export type SyncState = "loading" | "synced" | "local";

const STORAGE_KEY = "cheongi:history:v1";
const NAME_KEY = "cheongi:name";
const MAX_RECORDS = 50;
const CHANGE_EVENT = "cheongi:history-change";
const NAME_EVENT = "cheongi:name-change";
const ANONYMOUS = "익명";

// ── 이름 ────────────────────────────────────────────────

export function getName(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setName(name: string) {
  try {
    window.localStorage.setItem(NAME_KEY, name);
  } catch {
    // 저장 못 해도 이번 세션 동안은 화면 상태로 유지된다
  }
  window.dispatchEvent(new Event(NAME_EVENT));
}

/** 저장에 쓸 이름. 비워 두면 "익명"으로 남긴다. */
function nameForSave(): string {
  return getName().trim() || ANONYMOUS;
}

/** 이름 입력칸이 쓰는 훅 */
export function useName() {
  const [name, setNameState] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      setNameState(getName());
      setLoaded(true);
    };
    sync();
    window.addEventListener(NAME_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(NAME_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const update = useCallback((value: string) => {
    setNameState(value);
    setName(value);
  }, []);

  return { name, setName: update, loaded };
}

// ── 로컬 저장 (오프라인 폴백 겸 즉시 표시용) ───────────────

function read(): FortuneRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // 저장 형식이 바뀌거나 손상된 항목은 걸러낸다
    return parsed
      .filter(
        (r): r is FortuneRecord =>
          !!r &&
          typeof r === "object" &&
          typeof (r as FortuneRecord).id === "string" &&
          typeof (r as FortuneRecord).at === "number" &&
          typeof (r as FortuneRecord).summary === "string" &&
          (r as FortuneRecord).type in TYPE_LABELS
      )
      // 이름 기능이 생기기 전에 쌓인 기록은 익명으로 취급한다
      .map((r) => ({ ...r, name: typeof r.name === "string" ? r.name : ANONYMOUS }));
  } catch {
    return [];
  }
}

function write(records: FortuneRecord[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // 저장 공간이 없거나 차단된 환경 — 기록만 못 남기고 운세는 정상 동작
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sortAndTrim(records: FortuneRecord[]): FortuneRecord[] {
  return [...records].sort((a, b) => b.at - a.at).slice(0, MAX_RECORDS);
}

// ── 서버(Supabase) 동기화 ──────────────────────────────────

/**
 * 서버에 기록을 저장한다. 실패해도 로컬 기록은 이미 남아 있으므로 조용히 넘어간다.
 * 운세 종류는 내용 앞에 "[타로] " 형태로 붙여 3개 컬럼만으로 구분한다.
 */
async function pushToServer(record: FortuneRecord): Promise<void> {
  try {
    await fetch("/api/fortunes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: record.id,
        name: record.name,
        content: `[${TYPE_LABELS[record.type]}] ${record.summary}`,
        at: record.at,
      }),
    });
  } catch {
    // 오프라인이거나 아직 Supabase 미설정 — 로컬 기록만 남는다
  }
}

/** 서버가 돌려준 "[타로] 내용" 을 종류와 내용으로 되돌린다 */
function parseContent(content: string): { type: FortuneType; summary: string } {
  const matched = content.match(/^\[([^\]]+)\]\s*([\s\S]*)$/);
  if (matched) {
    const type = LABEL_TO_TYPE[matched[1]];
    if (type) return { type, summary: matched[2] };
  }
  return { type: "today", summary: content };
}

export function addRecord(type: FortuneType, summary: string) {
  if (typeof window === "undefined") return;
  const record: FortuneRecord = {
    id: newId(),
    type,
    at: Date.now(),
    summary,
    name: nameForSave(),
  };

  // 먼저 로컬에 남겨 즉시 보이게 하고, 서버 저장은 뒤따라간다
  write(sortAndTrim([record, ...read()]));
  void pushToServer(record).then(() => {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  });
}

export async function clearRecords(type?: FortuneType) {
  if (typeof window === "undefined") return;
  write(type ? read().filter((r) => r.type !== type) : []);

  try {
    const params = new URLSearchParams({ name: nameForSave() });
    if (type) params.set("label", TYPE_LABELS[type]);
    await fetch(`/api/fortunes?${params}`, { method: "DELETE" });
  } catch {
    // 서버에 못 지워도 로컬에서는 이미 사라진 상태
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function formatAt(at: number): string {
  return new Date(at).toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * 기록을 읽어오는 훅. type 을 주면 해당 종류만 걸러서 돌려준다.
 * 로컬 기록을 먼저 보여준 뒤, Supabase 가 연결돼 있으면 내 이름으로 저장된
 * 서버 기록과 합친다. 서버 렌더 결과와 맞추기 위해 첫 렌더는 빈 배열로 시작한다.
 */
export function useFortuneHistory(type?: FortuneType) {
  const [records, setRecords] = useState<FortuneRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sync, setSync] = useState<SyncState>("loading");

  const refresh = useCallback(async () => {
    // 로컬 기록을 먼저 즉시 표시
    const local = read().filter((r) => (type ? r.type === type : true));
    setRecords(local);
    setLoaded(true);

    try {
      const params = new URLSearchParams({ name: nameForSave() });
      if (type) params.set("label", TYPE_LABELS[type]);
      const res = await fetch(`/api/fortunes?${params}`);
      if (!res.ok) throw new Error("fetch failed");
      const json = await res.json();

      if (!json.configured) {
        setSync("local");
        return;
      }

      // 서버 기록과 로컬 기록을 id 기준으로 합친다 (아직 못 올린 기록도 보이도록)
      const fromServer: FortuneRecord[] = (
        json.records as { id: string; name: string; content: string; at: number }[]
      ).map((r) => {
        const { type: parsedType, summary } = parseContent(r.content);
        return { id: r.id, type: parsedType, summary, at: r.at, name: r.name };
      });

      const merged = new Map<string, FortuneRecord>();
      for (const r of [...fromServer, ...local]) merged.set(r.id, r);
      setRecords(sortAndTrim([...merged.values()]));
      setSync("synced");
    } catch {
      setSync("local");
    }
  }, [type]);

  useEffect(() => {
    void refresh();
    const onChange = () => void refresh();
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener(NAME_EVENT, onChange);
    // 다른 탭에서 뽑은 운세도 반영한다
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener(NAME_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  return { records, loaded, sync };
}
