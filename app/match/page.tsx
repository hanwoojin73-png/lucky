"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import NameField from "../NameField";
import { addRecord } from "../history";
import {
  ANIMALS,
  ZODIAC_SIGNS,
  getAnimalIndex,
  getZodiacIndex,
  hashStr,
  makeRng,
} from "../fortuneUtils";

type MatchResult = {
  total: number;
  sub: { label: string; value: number }[];
  message: string;
  profileA: string;
  profileB: string;
};

const TIERS: { min: number; message: string }[] = [
  {
    min: 90,
    message:
      "하늘이 맺어준 인연입니다. 함께 있을 때 서로의 운이 배가되는 천생연분이니, 이 인연을 소중히 가꾸세요.",
  },
  {
    min: 80,
    message:
      "서로의 부족한 기운을 채워주는 찰떡궁합입니다. 솔직한 대화가 더해지면 최고의 짝이 됩니다.",
  },
  {
    min: 70,
    message:
      "좋은 기운이 흐르는 인연입니다. 서로 다른 점을 틀림이 아닌 매력으로 보면 관계가 깊어집니다.",
  },
  {
    min: 0,
    message:
      "노력으로 완성되는 인연입니다. 처음엔 부딪혀도, 맞춰갈수록 단단해지는 대기만성형 궁합입니다.",
  },
];

function computeMatch(a: string, b: string): MatchResult {
  // 순서와 무관하게 같은 두 사람이면 항상 같은 점수가 나오도록 정렬
  const key = [a, b].sort().join("+");
  const rng = makeRng(hashStr(key));
  const sub = [
    { label: "성격", value: 55 + Math.floor(rng() * 46) },
    { label: "애정", value: 55 + Math.floor(rng() * 46) },
    { label: "미래", value: 55 + Math.floor(rng() * 46) },
  ];
  const total = Math.round(sub.reduce((s, x) => s + x.value, 0) / sub.length);

  const profile = (dateStr: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return `${ANIMALS[getAnimalIndex(y)].name} · ${ZODIAC_SIGNS[getZodiacIndex(m, d)].name}`;
  };

  return {
    total,
    sub,
    message: TIERS.find((t) => total >= t.min)!.message,
    profileA: profile(a),
    profileB: profile(b),
  };
}

export default function MatchPage() {
  const [dateA, setDateA] = useState("");
  const [dateB, setDateB] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);

  const submit = () => {
    if (!dateA || !dateB) return;
    const computed = computeMatch(dateA, dateB);
    setResult(computed);
    addRecord(
      "match",
      `인연 지수 ${computed.total}점 — ${computed.profileA} × ${computed.profileB}`
    );
  };

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>💞 궁합</h1>
      <p className={styles.subtitle}>두 사람의 생년월일로 인연의 깊이를 헤아려 봅니다</p>

      <NameField />

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pa">
            첫 번째 사람
          </label>
          <input
            id="pa"
            type="date"
            className={styles.input}
            value={dateA}
            onChange={(e) => setDateA(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pb">
            두 번째 사람
          </label>
          <input
            id="pb"
            type="date"
            className={styles.input}
            value={dateB}
            onChange={(e) => setDateB(e.target.value)}
          />
        </div>
        <button
          className={styles.button}
          onClick={submit}
          disabled={!dateA || !dateB}
        >
          궁합 보기
        </button>
      </div>

      {result && (
        <div className={styles.resultCard}>
          <div className={styles.scoreCircle}>
            <span className={styles.scoreNumber}>{result.total}</span>
            <span className={styles.scoreUnit}>인연 지수</span>
          </div>

          <div className={styles.tags}>
            <span className={styles.tag}>💙 {result.profileA}</span>
            <span className={styles.tag}>❤️ {result.profileB}</span>
          </div>

          {result.sub.map((s) => (
            <div key={s.label} className={styles.barRow}>
              <span className={styles.barLabel}>{s.label}</span>
              <div className={styles.barTrack}>
                <div className={styles.barFill} style={{ width: `${s.value}%` }} />
              </div>
              <span className={styles.barValue}>{s.value}</span>
            </div>
          ))}

          <p className={styles.resultText}>{result.message}</p>
        </div>
      )}

      <p className={styles.note}>같은 두 사람은 언제 봐도 같은 인연 지수가 나옵니다.</p>

      <FortuneHistory type="match" />
    </main>
  );
}
