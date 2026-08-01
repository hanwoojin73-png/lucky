"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import NameField from "../NameField";
import { addRecord } from "../history";

const STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
const STEM_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
const BRANCH_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

// 오행: 0목 1화 2토 3금 4수
const STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
const BRANCH_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const ELEM_NAMES = ["목(木)", "화(火)", "토(土)", "금(金)", "수(水)"];

const DAY_MASTER: { symbol: string; text: string }[] = [
  {
    symbol: "곧게 뻗은 큰 나무",
    text: "리더의 기상을 타고났습니다. 한번 세운 뜻은 굽히지 않는 대신, 가끔은 바람에 흔들리는 유연함이 큰 나무를 더 오래 살게 합니다.",
  },
  {
    symbol: "부드러운 덩굴과 화초",
    text: "유연하고 섬세하며 어디서든 적응하는 생명력이 있습니다. 부드러움이 곧 강함이니, 주변과 어우러질 때 가장 크게 자랍니다.",
  },
  {
    symbol: "만물을 비추는 태양",
    text: "밝고 정열적이며 주변을 환하게 만드는 존재입니다. 다만 태양은 쉬지 않으면 뜨거워지니, 베푸는 만큼 스스로도 돌보세요.",
  },
  {
    symbol: "어둠을 밝히는 촛불",
    text: "따뜻하고 헌신적이며 통찰이 깊습니다. 은은한 불빛이 밤길을 인도하듯, 당신의 세심함이 사람들을 끌어당깁니다.",
  },
  {
    symbol: "듬직한 큰 산",
    text: "묵직한 신뢰감과 포용력을 지녔습니다. 산은 서두르지 않아도 모두가 우러러보니, 꾸준함이 곧 당신의 무기입니다.",
  },
  {
    symbol: "만물을 기르는 기름진 밭",
    text: "성실하고 현실적이며 사람을 키워내는 재주가 있습니다. 뿌린 만큼 거두는 명식이니 정성을 들인 일은 배신하지 않습니다.",
  },
  {
    symbol: "단단한 강철과 바위",
    text: "결단력과 의리가 남다릅니다. 강철은 두드릴수록 명검이 되니, 시련이 곧 당신을 빛나게 하는 담금질입니다.",
  },
  {
    symbol: "세공된 보석",
    text: "예리한 감각과 세련미를 타고났습니다. 보석은 흠집에 민감하지만, 갈고닦을수록 그 광채는 누구도 따라올 수 없습니다.",
  },
  {
    symbol: "도도히 흐르는 큰 강",
    text: "스케일이 크고 지혜가 깊어 막힘없이 나아갑니다. 큰물은 그릇을 가리지 않으니, 다양한 사람과 경험이 곧 재산입니다.",
  },
  {
    symbol: "촉촉이 적시는 이슬비",
    text: "총명하고 감수성이 풍부하며 스며들 듯 사람을 움직입니다. 빗물이 대지를 깨우듯, 당신의 아이디어가 세상을 바꿉니다.",
  },
];

type Pillar = { label: string; stem: number; branch: number };

function jdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

// 절기 기준 월지 (간략 만세력: 평균 절입일 사용)
function monthBranch(m: number, d: number): number {
  const cutoffs: [number, number, number][] = [
    [1, 6, 1], [2, 4, 2], [3, 6, 3], [4, 5, 4], [5, 6, 5], [6, 6, 6],
    [7, 7, 7], [8, 8, 8], [9, 8, 9], [10, 8, 10], [11, 7, 11], [12, 7, 0],
  ];
  let branch = 0; // 1/1 ~ 1/5 는 전년 자월
  for (const [cm, cd, cb] of cutoffs) {
    if (m > cm || (m === cm && d >= cd)) branch = cb;
  }
  return branch;
}

function computeSaju(y: number, m: number, d: number, hour: number | null) {
  // 연주: 입춘(2/4 무렵) 전이면 전년도
  const effYear = m < 2 || (m === 2 && d < 4) ? y - 1 : y;
  const yearStem = (((effYear - 4) % 10) + 10) % 10;
  const yearBranch = (((effYear - 4) % 12) + 12) % 12;

  // 월주
  const mBranch = monthBranch(m, d);
  const monthIdx = (mBranch + 10) % 12; // 인월=0
  const inWolStem = ((yearStem % 5) * 2 + 2) % 10;
  const monthStem = (inWolStem + monthIdx) % 10;

  // 일주
  const dayIdx = (jdn(y, m, d) + 49) % 60;
  const dayStem = dayIdx % 10;
  const dayBranch = dayIdx % 12;

  const pillars: Pillar[] = [
    { label: "연주 (뿌리)", stem: yearStem, branch: yearBranch },
    { label: "월주 (성장)", stem: monthStem, branch: mBranch },
    { label: "일주 (나)", stem: dayStem, branch: dayBranch },
  ];

  // 시주
  if (hour !== null) {
    const hourBranch = Math.floor(((hour + 1) % 24) / 2);
    const jaSiStem = ((dayStem % 5) * 2) % 10;
    const hourStem = (jaSiStem + hourBranch) % 10;
    pillars.push({ label: "시주 (결실)", stem: hourStem, branch: hourBranch });
  }

  // 오행 분포
  const counts = [0, 0, 0, 0, 0];
  for (const p of pillars) {
    counts[STEM_ELEM[p.stem]]++;
    counts[BRANCH_ELEM[p.branch]]++;
  }

  return { pillars, dayStem, counts };
}

export default function SajuPage() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [unknownTime, setUnknownTime] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof computeSaju> | null>(null);

  const submit = () => {
    if (!date) return;
    const [y, m, d] = date.split("-").map(Number);
    const hour = unknownTime || !time ? null : Number(time.split(":")[0]);
    const computed = computeSaju(y, m, d, hour);
    setResult(computed);

    const top = computed.counts.indexOf(Math.max(...computed.counts));
    addRecord(
      "saju",
      `${date} — ${STEMS[computed.dayStem]}(${STEM_HANJA[computed.dayStem]}) 일간 · ${DAY_MASTER[computed.dayStem].symbol} · ${ELEM_NAMES[top]} 최강`
    );
  };

  const strongest = result
    ? result.counts.indexOf(Math.max(...result.counts))
    : 0;
  const missing = result
    ? result.counts
        .map((c, i) => (c === 0 ? ELEM_NAMES[i] : null))
        .filter((v): v is string => v !== null)
    : [];

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>📜 사주팔자</h1>
      <p className={styles.subtitle}>
        태어난 날의 하늘 기운으로 명식을 세워 드립니다
      </p>

      <NameField />

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="birth">
            생년월일
          </label>
          <input
            id="birth"
            type="date"
            className={styles.input}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="btime">
            태어난 시각
          </label>
          <input
            id="btime"
            type="time"
            className={styles.input}
            value={time}
            disabled={unknownTime}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={unknownTime}
            onChange={(e) => setUnknownTime(e.target.checked)}
          />
          시간 모름
        </label>
        <button className={styles.button} onClick={submit} disabled={!date}>
          명식 세우기
        </button>
      </div>

      {result && (
        <div className={styles.resultCard}>
          <span className={styles.resultTitle}>
            {STEMS[result.dayStem]}({STEM_HANJA[result.dayStem]})의 명(命) —{" "}
            {DAY_MASTER[result.dayStem].symbol}
          </span>

          <div className={styles.pillars}>
            {result.pillars.map((p, i) => (
              <div
                key={p.label}
                className={`${styles.pillar} ${i === 2 ? styles.pillarHighlight : ""}`}
              >
                <span className={styles.pillarLabel}>{p.label}</span>
                <span className={styles.hanja}>
                  {STEM_HANJA[p.stem]}
                  {BRANCH_HANJA[p.branch]}
                </span>
                <span className={styles.hangul}>
                  {STEMS[p.stem]}
                  {BRANCHES[p.branch]}
                </span>
              </div>
            ))}
          </div>

          <p className={styles.resultText}>{DAY_MASTER[result.dayStem].text}</p>

          <div className={styles.tags}>
            {ELEM_NAMES.map((name, i) => (
              <span key={name} className={styles.tag}>
                {name} {result.counts[i]}
              </span>
            ))}
          </div>
          <p className={styles.resultText}>
            사주에 <b>{ELEM_NAMES[strongest]}</b> 기운이 가장 강하게 흐릅니다.
            {missing.length > 0
              ? ` 부족한 ${missing.join(", ")} 기운을 채우는 색과 활동을 가까이하면 균형이 잡힙니다.`
              : " 다섯 기운이 고루 갖춰진 조화로운 명식입니다."}
          </p>
        </div>
      )}

      <p className={styles.note}>
        ※ 평균 절입일 기준의 간략 만세력으로, 실제 명식과 다를 수 있습니다. 재미로 봐 주세요.
      </p>

      <FortuneHistory type="saju" />
    </main>
  );
}
