"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import NameField from "../NameField";
import { addRecord } from "../history";
import {
  ANIMALS,
  DAILY_MESSAGES,
  LUCKY_COLORS,
  getAnimalIndex,
  hashStr,
  makeRng,
  todayKey,
} from "../fortuneUtils";

type AnimalResult = {
  animalIdx: number;
  year: number;
  message: string;
  color: string;
  direction: string;
};

const DIRECTIONS = ["동쪽", "서쪽", "남쪽", "북쪽", "남동쪽", "북서쪽"];

export default function AnimalPage() {
  const [year, setYear] = useState("");
  const [result, setResult] = useState<AnimalResult | null>(null);

  const submit = () => {
    const y = Number(year);
    if (!y || y < 1900 || y > 2100) return;
    const animalIdx = getAnimalIndex(y);
    const rng = makeRng(hashStr(`${todayKey()}#animal#${animalIdx}`));
    const drawn: AnimalResult = {
      animalIdx,
      year: y,
      message: DAILY_MESSAGES[Math.floor(rng() * DAILY_MESSAGES.length)],
      color: LUCKY_COLORS[Math.floor(rng() * LUCKY_COLORS.length)],
      direction: DIRECTIONS[Math.floor(rng() * DIRECTIONS.length)],
    };
    setResult(drawn);
    addRecord(
      "animal",
      `${y}년생 ${ANIMALS[animalIdx].name} — ${drawn.message} (행운의 색 ${drawn.color} · 방향 ${drawn.direction})`
    );
  };

  const animal = result ? ANIMALS[result.animalIdx] : null;

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>🐲 띠 운세</h1>
      <p className={styles.subtitle}>태어난 해를 알려주시면 12지신의 기운을 읽어 드립니다</p>

      <NameField />

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="ayear">
            태어난 해 (예: 1995)
          </label>
          <input
            id="ayear"
            type="number"
            min={1900}
            max={2100}
            placeholder="1995"
            className={styles.input}
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
        <button
          className={styles.button}
          onClick={submit}
          disabled={!year || Number(year) < 1900 || Number(year) > 2100}
        >
          띠 운세 보기
        </button>
      </div>

      {result && animal && (
        <div className={styles.resultCard}>
          <span className={styles.emoji}>{animal.emoji}</span>
          <span className={styles.resultTitle}>
            {result.year}년생 — {animal.name} ({animal.hanja})
          </span>
          <p className={styles.resultText}>{animal.trait}</p>
          <p className={styles.resultText}>
            <b>오늘의 기운</b> — {result.message}
          </p>
          <div className={styles.tags}>
            <span className={styles.tag}>행운의 색 {result.color}</span>
            <span className={styles.tag}>행운의 방향 {result.direction}</span>
          </div>
        </div>
      )}

      <p className={styles.note}>
        ※ 정통 명리에서는 입춘 기준으로 띠가 바뀝니다. 1~2월생은 전년도 띠일 수 있어요.
      </p>

      <FortuneHistory type="animal" />
    </main>
  );
}
