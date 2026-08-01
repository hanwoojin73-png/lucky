"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import NameField from "../NameField";
import { addRecord } from "../history";
import {
  DAILY_MESSAGES,
  LUCKY_COLORS,
  LUCKY_ITEMS,
  ZODIAC_SIGNS,
  getZodiacIndex,
  hashStr,
  makeRng,
  todayKey,
} from "../fortuneUtils";

type ZodiacResult = {
  signIdx: number;
  message: string;
  color: string;
  item: string;
  luckyNumber: number;
};

export default function ZodiacPage() {
  const [date, setDate] = useState("");
  const [result, setResult] = useState<ZodiacResult | null>(null);

  const submit = () => {
    if (!date) return;
    const [, m, d] = date.split("-").map(Number);
    const signIdx = getZodiacIndex(m, d);
    // 같은 날, 같은 별자리는 항상 같은 운세가 나오도록 날짜 기반 시드 사용
    const rng = makeRng(hashStr(`${todayKey()}#zodiac#${signIdx}`));
    const drawn: ZodiacResult = {
      signIdx,
      message: DAILY_MESSAGES[Math.floor(rng() * DAILY_MESSAGES.length)],
      color: LUCKY_COLORS[Math.floor(rng() * LUCKY_COLORS.length)],
      item: LUCKY_ITEMS[Math.floor(rng() * LUCKY_ITEMS.length)],
      luckyNumber: 1 + Math.floor(rng() * 45),
    };
    setResult(drawn);
    addRecord(
      "zodiac",
      `${ZODIAC_SIGNS[signIdx].name} — ${drawn.message} (행운의 색 ${drawn.color} · 숫자 ${drawn.luckyNumber})`
    );
  };

  const sign = result ? ZODIAC_SIGNS[result.signIdx] : null;

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>⭐ 별자리 운세</h1>
      <p className={styles.subtitle}>생일을 알려주시면 오늘의 별이 전하는 말을 읽어 드립니다</p>

      <NameField />

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="zbirth">
            생년월일
          </label>
          <input
            id="zbirth"
            type="date"
            className={styles.input}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <button className={styles.button} onClick={submit} disabled={!date}>
          별자리 운세 보기
        </button>
      </div>

      {result && sign && (
        <div className={styles.resultCard}>
          <span className={styles.emoji}>{sign.symbol}</span>
          <span className={styles.resultTitle}>{sign.name}</span>
          <span className={styles.hangul}>
            {sign.period} · {sign.element}의 별자리
          </span>
          <p className={styles.resultText}>{result.message}</p>
          <div className={styles.tags}>
            <span className={styles.tag}>행운의 색 {result.color}</span>
            <span className={styles.tag}>행운의 숫자 {result.luckyNumber}</span>
            <span className={styles.tag}>행운의 아이템 {result.item}</span>
          </div>
        </div>
      )}

      <p className={styles.note}>오늘의 별자리 운세는 자정에 새로 갱신됩니다.</p>

      <FortuneHistory type="zodiac" />
    </main>
  );
}
