"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../shared.module.css";
import FortuneHistory from "../FortuneHistory";
import AuthPanel from "../AuthPanel";
import { addRecord } from "../history";

type TarotCard = {
  name: string;
  en: string;
  emoji: string;
  keyword: string;
  meaning: string;
};

const DECK: TarotCard[] = [
  { name: "광대", en: "The Fool", emoji: "🃏", keyword: "새로운 시작", meaning: "두려움 없는 첫걸음이 뜻밖의 행운을 부릅니다." },
  { name: "마법사", en: "The Magician", emoji: "🪄", keyword: "재능과 창조", meaning: "가진 능력을 모두 꺼내 쓸 때입니다. 실행이 답입니다." },
  { name: "여사제", en: "The High Priestess", emoji: "🌙", keyword: "직관", meaning: "겉으로 드러나지 않은 진실이 있습니다. 내면의 소리를 믿으세요." },
  { name: "여황제", en: "The Empress", emoji: "👑", keyword: "풍요", meaning: "노력의 결실이 무르익습니다. 넉넉히 베풀수록 커집니다." },
  { name: "황제", en: "The Emperor", emoji: "🏛️", keyword: "안정과 권위", meaning: "기반을 단단히 다질 시기입니다. 원칙을 지키면 흔들리지 않습니다." },
  { name: "교황", en: "The Hierophant", emoji: "📿", keyword: "지혜와 조언", meaning: "믿을 만한 조언자가 나타납니다. 전통적인 방법이 유리합니다." },
  { name: "연인", en: "The Lovers", emoji: "💕", keyword: "사랑과 선택", meaning: "마음이 이끄는 쪽에 답이 있습니다. 중요한 선택이 다가옵니다." },
  { name: "전차", en: "The Chariot", emoji: "🏇", keyword: "전진과 승리", meaning: "망설이지 말고 밀어붙이세요. 속도가 곧 승부수입니다." },
  { name: "힘", en: "Strength", emoji: "🦁", keyword: "용기와 인내", meaning: "힘이 아니라 부드러움으로 이기는 날입니다. 조급함만 다스리세요." },
  { name: "은둔자", en: "The Hermit", emoji: "🏮", keyword: "성찰", meaning: "혼자만의 시간이 필요합니다. 답은 바깥이 아니라 안에 있습니다." },
  { name: "운명의 수레바퀴", en: "Wheel of Fortune", emoji: "🎡", keyword: "전환점", meaning: "운의 흐름이 바뀌는 지점입니다. 변화를 두려워하지 마세요." },
  { name: "정의", en: "Justice", emoji: "⚖️", keyword: "균형과 공정", meaning: "뿌린 대로 거두는 시기입니다. 공정하게 판단하면 유리해집니다." },
  { name: "매달린 사람", en: "The Hanged Man", emoji: "🙃", keyword: "관점 전환", meaning: "멈춤은 후퇴가 아닙니다. 거꾸로 보면 새 길이 보입니다." },
  { name: "죽음", en: "Death", emoji: "🦋", keyword: "끝과 재생", meaning: "낡은 것을 놓아야 새것이 들어옵니다. 끝은 곧 시작입니다." },
  { name: "절제", en: "Temperance", emoji: "🕊️", keyword: "조화", meaning: "서로 다른 것이 섞여 최고의 결과를 냅니다. 중용을 지키세요." },
  { name: "악마", en: "The Devil", emoji: "😈", keyword: "유혹과 집착", meaning: "달콤한 유혹을 경계하세요. 묶인 줄은 스스로 풀 수 있습니다." },
  { name: "탑", en: "The Tower", emoji: "🗼", keyword: "급변", meaning: "예상 밖의 변화가 옵니다. 무너진 자리에 더 튼튼한 탑이 섭니다." },
  { name: "별", en: "The Star", emoji: "⭐", keyword: "희망", meaning: "어둠 끝에 별이 뜹니다. 소원을 구체적으로 그려 보세요." },
  { name: "달", en: "The Moon", emoji: "🌕", keyword: "불안과 환상", meaning: "보이는 게 전부가 아닙니다. 확인 전에는 판단을 미루세요." },
  { name: "태양", en: "The Sun", emoji: "☀️", keyword: "성공과 활력", meaning: "가장 밝은 카드가 나왔습니다. 자신 있게 나아가세요." },
  { name: "심판", en: "Judgement", emoji: "🎺", keyword: "부활과 소명", meaning: "다시 오지 않을 기회가 깨어납니다. 부름에 응답하세요." },
  { name: "세계", en: "The World", emoji: "🌍", keyword: "완성", meaning: "하나의 여정이 완성됩니다. 축하하고, 더 큰 무대로 나아가세요." },
];

const SLOTS = ["과 거", "현 재", "미 래"];

export default function TarotPage() {
  const [picks, setPicks] = useState<TarotCard[] | null>(null);
  const [flipped, setFlipped] = useState<boolean[]>([false, false, false]);

  const shuffle = () => {
    const indices = new Set<number>();
    while (indices.size < 3) {
      indices.add(Math.floor(Math.random() * DECK.length));
    }
    const drawn = [...indices].map((i) => DECK[i]);
    setPicks(drawn);
    setFlipped([false, false, false]);
    addRecord(
      "tarot",
      drawn.map((c, i) => `${SLOTS[i].replace(/ /g, "")} ${c.name}`).join(" · ")
    );
  };

  const flip = (i: number) => {
    setFlipped((prev) => prev.map((f, j) => (j === i ? true : f)));
  };

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← 홈으로
      </Link>
      <h1 className={styles.title}>🔮 타로 리딩</h1>
      <p className={styles.subtitle}>
        {picks
          ? "카드를 한 장씩 눌러 과거 · 현재 · 미래를 확인하세요"
          : "마음속으로 질문을 떠올린 뒤, 카드를 뽑아 보세요"}
      </p>

      <AuthPanel />

      {picks && (
        <div className={styles.tarotRow}>
          {picks.map((card, i) => (
            <div key={i} className={styles.tarotSlot}>
              <span className={styles.slotLabel}>{SLOTS[i]}</span>
              <div className={styles.scene}>
                <div
                  className={`${styles.card} ${styles.cardSm} ${flipped[i] ? styles.flipped : ""}`}
                  onClick={() => flip(i)}
                  role="button"
                  aria-label={`${SLOTS[i]} 카드 뒤집기`}
                >
                  <div className={styles.cardFront}>
                    <span className={styles.cardMark}>✦</span>
                    <span className={styles.cardBackText}>TAROT</span>
                    <span className={styles.cardMark}>✦</span>
                  </div>
                  <div className={styles.cardBack}>
                    <span className={styles.emoji}>{card.emoji}</span>
                    <span className={styles.grade}>{card.name}</span>
                    <span className={styles.hangul}>{card.en}</span>
                    <div className={styles.itemBox}>
                      <span className={styles.itemLabel}>{card.keyword}</span>
                    </div>
                    <p className={styles.message}>{card.meaning}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button className={styles.button} onClick={shuffle}>
        {picks ? "다시 뽑기" : "카드 뽑기"}
      </button>
      <p className={styles.note}>메이저 아르카나 22장 중 3장을 뽑습니다.</p>

      <FortuneHistory type="tarot" />
    </main>
  );
}
