// 여러 운세 페이지가 함께 쓰는 데이터/유틸

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  }
  return h >>> 0;
}

// mulberry32 — 같은 시드면 같은 결과가 나오는 결정적 난수
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

export const DAILY_MESSAGES = [
  "막혔던 일이 뚫리는 하루입니다. 오전에 가장 중요한 일을 처리하세요.",
  "귀인이 가까이 있습니다. 오늘 받은 호의는 꼭 기억해 두세요.",
  "말 한마디가 복을 부릅니다. 칭찬을 아끼지 마세요.",
  "금전운이 서서히 차오릅니다. 충동구매만 조심하면 좋은 흐름입니다.",
  "새로운 인연의 기운이 감돕니다. 모임 자리를 피하지 마세요.",
  "몸이 보내는 신호에 귀 기울이세요. 일찍 쉬면 내일이 가볍습니다.",
  "작은 오해가 생길 수 있는 날. 한 번 더 확인하면 무탈합니다.",
  "창의적인 아이디어가 샘솟습니다. 떠오르는 생각을 메모하세요.",
  "미뤄둔 연락을 하기 좋은 날입니다. 반가운 답이 돌아옵니다.",
  "서두르면 놓치는 게 생깁니다. 오늘은 한 템포 느리게 움직이세요.",
  "노력의 결실이 보이기 시작합니다. 자신감을 가지세요.",
  "정리정돈이 행운을 부릅니다. 책상 위부터 가볍게 치워 보세요.",
  "뜻밖의 제안이 들어올 수 있습니다. 열린 마음으로 들어 보세요.",
  "오늘의 배려가 내일의 기회로 돌아옵니다. 먼저 양보해 보세요.",
];

export const LUCKY_ITEMS = [
  "빨간 양말",
  "파란 볼펜",
  "따뜻한 차 한 잔",
  "동전 한 닢",
  "노란 손수건",
  "새 지폐",
  "초록색 노트",
  "손목시계",
  "달콤한 초콜릿",
  "하얀 운동화",
  "은색 열쇠고리",
  "네잎클로버 책갈피",
];

export const LUCKY_COLORS = [
  "골드",
  "로열 블루",
  "버건디",
  "에메랄드 그린",
  "라벤더",
  "선셋 오렌지",
  "펄 화이트",
  "미드나잇 네이비",
];

// ── 서양 별자리 ──────────────────────────────
export type ZodiacSign = {
  name: string;
  symbol: string;
  period: string;
  element: string;
};

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { name: "물병자리", symbol: "♒", period: "1.20 ~ 2.18", element: "바람" },
  { name: "물고기자리", symbol: "♓", period: "2.19 ~ 3.20", element: "물" },
  { name: "양자리", symbol: "♈", period: "3.21 ~ 4.19", element: "불" },
  { name: "황소자리", symbol: "♉", period: "4.20 ~ 5.20", element: "땅" },
  { name: "쌍둥이자리", symbol: "♊", period: "5.21 ~ 6.21", element: "바람" },
  { name: "게자리", symbol: "♋", period: "6.22 ~ 7.22", element: "물" },
  { name: "사자자리", symbol: "♌", period: "7.23 ~ 8.22", element: "불" },
  { name: "처녀자리", symbol: "♍", period: "8.23 ~ 9.22", element: "땅" },
  { name: "천칭자리", symbol: "♎", period: "9.23 ~ 10.22", element: "바람" },
  { name: "전갈자리", symbol: "♏", period: "10.23 ~ 11.22", element: "물" },
  { name: "사수자리", symbol: "♐", period: "11.23 ~ 12.21", element: "불" },
  { name: "염소자리", symbol: "♑", period: "12.22 ~ 1.19", element: "땅" },
];

export function getZodiacIndex(month: number, day: number): number {
  // [시작월, 시작일] — ZODIAC_SIGNS 배열 순서와 동일
  const starts: [number, number][] = [
    [1, 20], [2, 19], [3, 21], [4, 20], [5, 21], [6, 22],
    [7, 23], [8, 23], [9, 23], [10, 23], [11, 23], [12, 22],
  ];
  let idx = 11; // 1/1~1/19 은 염소자리
  for (let i = 0; i < starts.length; i++) {
    const [m, d] = starts[i];
    if (month > m || (month === m && day >= d)) idx = i;
  }
  return idx;
}

// ── 12지신 띠 ────────────────────────────────
export type AnimalSign = {
  name: string;
  hanja: string;
  emoji: string;
  trait: string;
};

export const ANIMALS: AnimalSign[] = [
  { name: "쥐띠", hanja: "子", emoji: "🐭", trait: "재치와 순발력이 뛰어나고 위기에 강합니다." },
  { name: "소띠", hanja: "丑", emoji: "🐮", trait: "우직한 성실함으로 결국 큰 결실을 맺습니다." },
  { name: "호랑이띠", hanja: "寅", emoji: "🐯", trait: "타고난 리더십과 용맹함으로 앞장서는 기질입니다." },
  { name: "토끼띠", hanja: "卯", emoji: "🐰", trait: "온화하고 섬세해 주변의 사랑을 받습니다." },
  { name: "용띠", hanja: "辰", emoji: "🐲", trait: "큰 뜻을 품고 비상하는 스케일이 남다릅니다." },
  { name: "뱀띠", hanja: "巳", emoji: "🐍", trait: "깊은 통찰력과 지혜로 조용히 목표를 이룹니다." },
  { name: "말띠", hanja: "午", emoji: "🐴", trait: "자유롭고 활동적이며 추진력이 넘칩니다." },
  { name: "양띠", hanja: "未", emoji: "🐑", trait: "따뜻한 감성과 예술적 재능을 지녔습니다." },
  { name: "원숭이띠", hanja: "申", emoji: "🐵", trait: "영리하고 다재다능해 못 하는 일이 없습니다." },
  { name: "닭띠", hanja: "酉", emoji: "🐔", trait: "꼼꼼하고 계획적이라 맡은 일을 빈틈없이 해냅니다." },
  { name: "개띠", hanja: "戌", emoji: "🐶", trait: "의리와 정의감이 강해 믿음을 주는 사람입니다." },
  { name: "돼지띠", hanja: "亥", emoji: "🐷", trait: "복이 많고 너그러워 사람과 재물이 따릅니다." },
];

export function getAnimalIndex(year: number): number {
  return (((year - 4) % 12) + 12) % 12;
}
