"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import NameField from "../NameField";
import { addRecord } from "../history";

type Fortune = {
  grade: string;
  message: string;
  item: string;
  emoji: string;
};

const FORTUNES: Fortune[] = [
  {
    grade: "대길 ★★★★★",
    message: "무엇을 해도 술술 풀리는 날! 오래 미뤄둔 일을 오늘 시작해 보세요.",
    item: "빨간 양말",
    emoji: "🌞",
  },
  {
    grade: "길 ★★★★☆",
    message: "뜻밖의 좋은 소식이 찾아옵니다. 연락 오는 전화를 놓치지 마세요.",
    item: "파란 볼펜",
    emoji: "🍀",
  },
  {
    grade: "중길 ★★★☆☆",
    message: "꾸준함이 빛을 발하는 날입니다. 평소의 루틴을 지키면 좋은 일이 생겨요.",
    item: "따뜻한 차 한 잔",
    emoji: "🌿",
  },
  {
    grade: "소길 ★★☆☆☆",
    message: "작은 실수가 있을 수 있지만 금방 회복됩니다. 여유를 가지세요.",
    item: "동전 한 닢",
    emoji: "🌤️",
  },
  {
    grade: "대길 ★★★★★",
    message: "귀인이 나타나는 날! 오늘 만나는 사람에게 먼저 인사를 건네 보세요.",
    item: "노란 손수건",
    emoji: "✨",
  },
  {
    grade: "길 ★★★★☆",
    message: "금전운이 상승 중입니다. 지갑 정리를 하면 행운이 배가 됩니다.",
    item: "새 지폐",
    emoji: "💰",
  },
  {
    grade: "중길 ★★★☆☆",
    message: "창의적인 아이디어가 샘솟는 날. 떠오르는 생각을 꼭 메모해 두세요.",
    item: "초록색 노트",
    emoji: "💡",
  },
  {
    grade: "소길 ★★☆☆☆",
    message: "서두르면 놓치는 게 생깁니다. 오늘은 한 템포 느리게 움직이세요.",
    item: "손목시계",
    emoji: "🐢",
  },
  {
    grade: "길 ★★★★☆",
    message: "대인운이 좋은 날입니다. 오랜 친구에게 먼저 연락해 보세요.",
    item: "달콤한 초콜릿",
    emoji: "🤝",
  },
  {
    grade: "대길 ★★★★★",
    message: "노력의 결실을 맺는 날! 자신감을 갖고 당당하게 나아가세요.",
    item: "하얀 운동화",
    emoji: "🏆",
  },
];

export default function TodayPage() {
  const [flipped, setFlipped] = useState(false);
  const [fortune, setFortune] = useState<Fortune | null>(null);

  const drawFortune = () => {
    if (flipped) {
      setFlipped(false);
      return;
    }
    const picked = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    setFortune(picked);
    setFlipped(true);
    addRecord("today", `${picked.grade} · 행운의 아이템 ${picked.item}`);
  };

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>🎴 오늘의 운세</h1>
      <p className={styles.subtitle}>버튼을 눌러 오늘의 운세 카드를 뒤집어 보세요</p>

      <NameField />

      <div className={styles.scene}>
        <div className={`${styles.card} ${flipped ? styles.flipped : ""}`}>
          <div className={styles.cardFront}>
            <span className={styles.cardMark}>✦</span>
            <span className={styles.cardBackText}>FORTUNE</span>
            <span className={styles.cardMark}>✦</span>
          </div>
          <div className={styles.cardBack}>
            {fortune && (
              <>
                <span className={styles.emoji}>{fortune.emoji}</span>
                <span className={styles.grade}>{fortune.grade}</span>
                <p className={styles.message}>{fortune.message}</p>
                <div className={styles.itemBox}>
                  <span className={styles.itemLabel}>행운의 아이템</span>
                  <span className={styles.itemName}>{fortune.item}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <button className={styles.button} onClick={drawFortune}>
        {flipped ? "다시 뽑기" : "운세 보기"}
      </button>

      <FortuneHistory type="today" />
    </main>
  );
}
