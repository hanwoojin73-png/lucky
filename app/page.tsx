import Link from "next/link";
import styles from "./shared.module.css";
import FortuneHistory from "./FortuneHistory";
import NameField from "./NameField";
import { getTodayCount } from "./lib/todayCount";

// 오늘의 집계를 매 요청마다 새로 세운다 (정적 캐시 금지)
export const dynamic = "force-dynamic";

const METHODS = [
  {
    href: "/today",
    emoji: "🎴",
    name: "오늘의 운세",
    desc: "카드 한 장을 뒤집어 보는 오늘의 총운과 행운의 아이템",
  },
  {
    href: "/saju",
    emoji: "📜",
    name: "사주팔자",
    desc: "생년월일시로 풀어보는 타고난 명식과 오행의 기운",
  },
  {
    href: "/tarot",
    emoji: "🔮",
    name: "타로",
    desc: "과거·현재·미래 3장 스프레드로 읽는 운명의 흐름",
  },
  {
    href: "/ziwei",
    emoji: "🌌",
    name: "자미두수",
    desc: "북두의 별들로 그리는 명반과 14주성의 운명 풀이",
  },
  {
    href: "/zodiac",
    emoji: "⭐",
    name: "별자리 운세",
    desc: "서양 점성술 12궁으로 보는 오늘의 별자리 운세",
  },
  {
    href: "/animal",
    emoji: "🐲",
    name: "띠 운세",
    desc: "12지신이 알려주는 내 띠의 기질과 오늘의 기운",
  },
  {
    href: "/match",
    emoji: "💞",
    name: "궁합",
    desc: "두 사람의 생년월일로 알아보는 인연 지수",
  },
];

export default async function Home() {
  const todayCount = await getTodayCount();

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>☯ 천기누설 天機漏洩</h1>
      <p className={styles.subtitle}>
        하늘의 비밀을 살짝 엿보는 곳 — 동서양 운명학 총집합
      </p>

      <div className={styles.todayCount}>
        {todayCount === null ? (
          <span className={styles.todayCountPending}>
            🔌 Supabase 연결 후 오늘의 집계가 표시됩니다
          </span>
        ) : (
          <>
            <span className={styles.todayCountLabel}>오늘 운세를 뽑은 사람</span>
            <span className={styles.todayCountNumber}>
              {todayCount.toLocaleString("ko-KR")}
              <span className={styles.todayCountUnit}>명</span>
            </span>
          </>
        )}
      </div>

      <NameField />

      <div className={styles.grid}>
        {METHODS.map((m) => (
          <Link key={m.href} href={m.href} className={styles.methodCard}>
            <span className={styles.methodEmoji}>{m.emoji}</span>
            <span className={styles.methodName}>{m.name}</span>
            <span className={styles.methodDesc}>{m.desc}</span>
          </Link>
        ))}
      </div>

      <p className={styles.note}>
        본 서비스의 풀이는 재미로 보는 참고용입니다. 오늘 하루, 좋은 것만 믿으세요 ✨
      </p>

      <FortuneHistory />
    </main>
  );
}
