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

const STORAGE_KEY = "cheongi:history:v1";
const MAX_RECORDS = 50;
const CHANGE_EVENT = "cheongi:history-change";

function read(): FortuneRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // 저장 형식이 바뀌거나 손상된 항목은 걸러낸다
    return parsed.filter(
      (r): r is FortuneRecord =>
        !!r &&
        typeof r === "object" &&
        typeof (r as FortuneRecord).id === "string" &&
        typeof (r as FortuneRecord).at === "number" &&
        typeof (r as FortuneRecord).summary === "string" &&
        (r as FortuneRecord).type in TYPE_LABELS
    );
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

export function addRecord(type: FortuneType, summary: string) {
  if (typeof window === "undefined") return;
  const record: FortuneRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    at: Date.now(),
    summary,
  };
  // 최신순으로 쌓고 오래된 것은 잘라낸다
  write([record, ...read()].slice(0, MAX_RECORDS));
}

export function clearRecords(type?: FortuneType) {
  if (typeof window === "undefined") return;
  write(type ? read().filter((r) => r.type !== type) : []);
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
 * 서버 렌더 결과와 맞추기 위해 첫 렌더는 빈 배열로 시작하고, 마운트 후 채운다.
 */
export function useFortuneHistory(type?: FortuneType) {
  const [records, setRecords] = useState<FortuneRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(() => {
    const all = read();
    setRecords(type ? all.filter((r) => r.type === type) : all);
    setLoaded(true);
  }, [type]);

  useEffect(() => {
    refresh();
    window.addEventListener(CHANGE_EVENT, refresh);
    // 다른 탭에서 뽑은 운세도 반영한다
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return { records, loaded };
}
