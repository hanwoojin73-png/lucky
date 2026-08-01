"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import NameField from "../NameField";
import { addRecord } from "../history";

const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
const BRANCH_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

const PALACES = [
  "명궁", "형제궁", "부처궁", "자녀궁", "재백궁", "질액궁",
  "천이궁", "노복궁", "관록궁", "전택궁", "복덕궁", "부모궁",
];

// 납음오행 → 오행국 수 (60갑자를 2개씩 묶은 30쌍 순서)
const NAYIN_BUREAU = [
  4, 6, 3, 5, 4, 6, 2, 5, 4, 3,
  2, 5, 6, 3, 2, 4, 6, 3, 5, 4,
  6, 2, 5, 4, 3, 2, 5, 6, 3, 2,
];

const BUREAU_NAMES: Record<number, string> = {
  2: "수이국(水二局)",
  3: "목삼국(木三局)",
  4: "금사국(金四局)",
  5: "토오국(土五局)",
  6: "화육국(火六局)",
};

type Star = { name: string; hanja: string; keyword: string; text: string };

const STARS: Star[] = [
  { name: "자미", hanja: "紫微", keyword: "제왕", text: "제왕의 별. 타고난 품격과 리더십으로 사람들의 중심에 서는 명입니다. 책임의 무게를 즐길 때 운이 열립니다." },
  { name: "천기", hanja: "天機", keyword: "지략", text: "지혜와 책략의 별. 두뇌 회전이 빠르고 변화를 읽는 눈이 탁월합니다. 생각을 실행으로 옮기는 것이 관건입니다." },
  { name: "태양", hanja: "太陽", keyword: "광명", text: "광명의 별. 명예와 활동력을 주관하며 베풀수록 빛나는 명입니다. 무대가 클수록 힘이 납니다." },
  { name: "무곡", hanja: "武曲", keyword: "재물", text: "재물과 결단의 별. 실행력과 재무 감각이 뛰어난 행동파입니다. 꾸준히 쌓으면 큰 부를 이룹니다." },
  { name: "천동", hanja: "天同", keyword: "복덕", text: "복덕의 별. 온화하고 낙천적이며 인복이 많습니다. 느긋함 속에 복이 스며드는 명입니다." },
  { name: "염정", hanja: "廉貞", keyword: "카리스마", text: "열정과 카리스마의 별. 승부처에서 강하고 매력이 넘칩니다. 감정의 파도만 다스리면 크게 됩니다." },
  { name: "천부", hanja: "天府", keyword: "곳간", text: "곳간의 별. 안정과 축적의 재능을 타고나 어디서든 기반을 잘 닦습니다. 지키는 힘이 곧 재산입니다." },
  { name: "태음", hanja: "太陰", keyword: "감성", text: "달의 별. 섬세한 감성과 직관, 재테크 감각을 지녔습니다. 조용히 스며들어 마음을 얻는 명입니다." },
  { name: "탐랑", hanja: "貪狼", keyword: "매력", text: "욕망과 매력의 별. 다재다능하고 사교성이 뛰어나 기회가 많습니다. 하나에 집중할 때 대성합니다." },
  { name: "거문", hanja: "巨門", keyword: "언변", text: "언변의 별. 말과 글, 분석으로 승부하는 명입니다. 깊이 파고드는 전문성이 곧 무기입니다." },
  { name: "천상", hanja: "天相", keyword: "신뢰", text: "재상의 별. 신뢰와 중재의 재능으로 귀인의 도움이 끊이지 않습니다. 함께할 때 더 크게 이룹니다." },
  { name: "천량", hanja: "天梁", keyword: "수호", text: "수호자의 별. 어른스럽고 베푸는 기질로 존경을 받습니다. 위기에서 오히려 빛나는 명입니다." },
  { name: "칠살", hanja: "七殺", keyword: "결단", text: "장군의 별. 결단력과 승부 근성이 남다른 개척자입니다. 모험이 곧 기회가 되는 명입니다." },
  { name: "파군", hanja: "破軍", keyword: "개척", text: "개혁의 별. 낡은 판을 부수고 새 판을 짜는 변혁가입니다. 변화를 두려워하지 않을 때 대운이 옵니다." },
];

// 명반 4×4 배치: 지지 → [열, 행]
const GRID_POS: Record<number, [number, number]> = {
  5: [1, 1], 6: [2, 1], 7: [3, 1], 8: [4, 1],
  4: [1, 2], 9: [4, 2],
  3: [1, 3], 10: [4, 3],
  2: [1, 4], 1: [2, 4], 0: [3, 4], 11: [4, 4],
};

type ZiweiResult = {
  ming: number;
  shen: number;
  bureau: number;
  cells: number[][]; // 지지별 주성 인덱스 목록
  mingStars: number[];
  borrowed: boolean;
};

function computeZiwei(lunarYear: number, month: number, day: number, hour: number): ZiweiResult {
  const yearStem = (((lunarYear - 4) % 10) + 10) % 10;
  const monthPalace = (2 + (month - 1)) % 12; // 인궁에서 정월 시작
  const hourBranch = Math.floor(((hour + 1) % 24) / 2);

  // 명궁: 생월 궁에서 자시를 시작으로 생시까지 역행
  const ming = (monthPalace - hourBranch + 12) % 12;
  // 신궁: 생월 궁에서 생시까지 순행
  const shen = (monthPalace + hourBranch) % 12;

  // 오행국: 명궁 간지의 납음오행 (오호둔으로 명궁 천간 산출)
  const inWolStem = ((yearStem % 5) * 2 + 2) % 10;
  const mingStem = (inWolStem + ((ming - 2 + 12) % 12)) % 10;
  const sexagenary = (((6 * mingStem - 5 * ming) % 60) + 60) % 60;
  const bureau = NAYIN_BUREAU[Math.floor(sexagenary / 2)];

  // 자미성 위치: 국수(局數)와 음력 생일로 산출
  const quotient = Math.ceil(day / bureau);
  const borrow = quotient * bureau - day;
  const z = (((2 + (quotient - 1) + (borrow % 2 === 0 ? borrow : -borrow)) % 12) + 12) % 12;
  const f = (((16 - z) % 12) + 12) % 12; // 천부: 인신(寅申) 축 대칭

  const cells: number[][] = Array.from({ length: 12 }, () => []);
  // 자미계 (역행)
  const ziweiSeries: [number, number][] = [[0, 0], [1, -1], [2, -3], [3, -4], [4, -5], [5, -8]];
  for (const [star, offset] of ziweiSeries) {
    cells[(z + offset + 24) % 12].push(star);
  }
  // 천부계 (순행)
  const tianfuSeries: [number, number][] = [[6, 0], [7, 1], [8, 2], [9, 3], [10, 4], [11, 5], [12, 6], [13, 10]];
  for (const [star, offset] of tianfuSeries) {
    cells[(f + offset) % 12].push(star);
  }

  // 명궁이 공궁이면 대궁의 별을 빌려 본다 (차성안궁)
  let mingStars = cells[ming];
  let borrowed = false;
  if (mingStars.length === 0) {
    mingStars = cells[(ming + 6) % 12];
    borrowed = true;
  }

  return { ming, shen, bureau, cells, mingStars, borrowed };
}

export default function ZiweiPage() {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [result, setResult] = useState<ZiweiResult | null>(null);

  const valid =
    Number(year) >= 1900 && Number(year) <= 2100 &&
    Number(month) >= 1 && Number(month) <= 12 &&
    Number(day) >= 1 && Number(day) <= 30 &&
    time !== "";

  const submit = () => {
    if (!valid) return;
    const computed = computeZiwei(
      Number(year),
      Number(month),
      Number(day),
      Number(time.split(":")[0])
    );
    setResult(computed);

    const mainStars = computed.mingStars.map((s) => STARS[s].name).join("·") || "공궁";
    addRecord(
      "ziwei",
      `음력 ${year}.${month}.${day} — 명궁 ${BRANCHES[computed.ming]}(${BRANCH_HANJA[computed.ming]}) · ${BUREAU_NAMES[computed.bureau]} · ${mainStars}`
    );
  };

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>🌌 자미두수</h1>
      <p className={styles.subtitle}>
        북두의 별들로 명반(命盤)을 그려 타고난 명을 읽습니다
      </p>

      <NameField />

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="zy">
            음력 생년
          </label>
          <input
            id="zy"
            type="number"
            min={1900}
            max={2100}
            placeholder="1990"
            className={styles.input}
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="zm">
            음력 월
          </label>
          <input
            id="zm"
            type="number"
            min={1}
            max={12}
            placeholder="3"
            className={styles.input}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="zd">
            음력 일
          </label>
          <input
            id="zd"
            type="number"
            min={1}
            max={30}
            placeholder="15"
            className={styles.input}
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="zt">
            태어난 시각
          </label>
          <input
            id="zt"
            type="time"
            className={styles.input}
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <button className={styles.button} onClick={submit} disabled={!valid}>
          명반 그리기
        </button>
      </div>

      {result && (
        <div className={styles.resultCard}>
          <span className={styles.resultTitle}>
            명궁 {BRANCHES[result.ming]}({BRANCH_HANJA[result.ming]}) · {BUREAU_NAMES[result.bureau]}
          </span>

          <div className={styles.zwGrid}>
            {Array.from({ length: 12 }, (_, b) => {
              const [col, row] = GRID_POS[b];
              return (
                <div
                  key={b}
                  className={`${styles.zwCell} ${b === result.ming ? styles.zwMing : ""}`}
                  style={{ gridColumn: col, gridRow: row }}
                >
                  <span className={styles.zwPalace}>
                    {PALACES[(result.ming - b + 12) % 12]}
                    {b === result.ming && <span className={styles.zwBadge}>命</span>}
                    {b === result.shen && <span className={`${styles.zwBadge} ${styles.zwBadgeShen}`}>身</span>}
                  </span>
                  <span className={styles.zwBranch}>
                    {BRANCH_HANJA[b]} {BRANCHES[b]}
                  </span>
                  <span className={styles.zwStars}>
                    {result.cells[b].map((s) => (
                      <span key={s} className={styles.zwStar}>
                        {STARS[s].name}
                      </span>
                    ))}
                  </span>
                </div>
              );
            })}
            <div className={styles.zwCenter}>
              <span className={styles.zwCenterTitle}>命盤</span>
              <span className={styles.zwCenterLine}>{BUREAU_NAMES[result.bureau]}</span>
              <span className={styles.zwCenterLine}>
                명궁 {BRANCH_HANJA[result.ming]} · 신궁 {BRANCH_HANJA[result.shen]}
              </span>
            </div>
          </div>

          {result.borrowed && (
            <p className={styles.resultText}>
              명궁이 공궁(주성 없음)이라, 마주 보는 궁의 별을 빌려 읽습니다.
            </p>
          )}
          {result.mingStars.map((s) => (
            <div key={s} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span className={styles.grade}>
                {STARS[s].name}({STARS[s].hanja}) — {STARS[s].keyword}의 별
              </span>
              <p className={styles.resultText}>{STARS[s].text}</p>
            </div>
          ))}
        </div>
      )}

      <p className={styles.note}>
        ※ 자미두수는 음력 생일로 봅니다. 윤달은 해당 달로 입력해 주세요. 14주성만 배치한
        간략 명반으로, 전문 감정과는 다를 수 있습니다.
      </p>

      <FortuneHistory type="ziwei" />
    </main>
  );
}
