import { NextResponse } from "next/server";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "anthropic/claude-opus-5";
const TIMEOUT_MS = 30_000;

/** 화면에서 쓰는 운세 한 건 */
type AiFortune = {
  grade: string;
  message: string;
  item: string;
  emoji: string;
};

const SYSTEM_PROMPT = `당신은 한국의 따뜻하고 재치 있는 운세 작가입니다.
오늘의 운세를 하나 지어내어 아래 JSON 형식으로만 답하세요. 설명이나 코드펜스 없이 JSON만 출력합니다.

{
  "grade": "대길 ★★★★★ 형식의 등급 (대길/길/중길/소길 중 하나 + 별 5개, 채운 별은 ★ 빈 별은 ☆)",
  "message": "오늘의 운세 한두 문장. 구체적인 행동 제안을 포함하고 60자 이내로.",
  "item": "행운의 아이템 (구체적인 사물 하나, 10자 이내)",
  "emoji": "운세 분위기에 맞는 이모지 한 개"
}

규칙:
- 반드시 한국어로 씁니다.
- 불운을 단정하지 말고, 주의를 주더라도 희망적으로 마무리합니다.
- 건강·질병·죽음·금전 손실을 구체적으로 예언하지 않습니다.
- 매번 새롭고 서로 다른 내용을 만듭니다.`;

/** 설정 전이면 클라이언트가 기본 운세로 넘어가도록 알린다 */
function notConfigured() {
  return NextResponse.json({ configured: false });
}

/**
 * 모델이 코드펜스나 앞뒤 설명을 붙여도 JSON 부분만 뽑아낸다.
 * 형식이 조금 어긋나도 운세가 깨지지 않도록 각 항목에 기본값을 둔다.
 */
function parseFortune(raw: string): AiFortune | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(match[0]);
  } catch {
    return null;
  }

  const text = (v: unknown, fallback: string, max: number) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, max) : fallback;

  const message = text(parsed.message, "", 200);
  if (!message) return null; // 본문이 없으면 실패로 본다

  return {
    grade: text(parsed.grade, "길 ★★★★☆", 30),
    message,
    item: text(parsed.item, "따뜻한 차 한 잔", 30),
    emoji: text(parsed.emoji, "✨", 8),
  };
}

/** POST /api/ai-fortune — AI가 오늘의 운세를 새로 지어낸다 */
export async function POST() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return notConfigured();

  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;

  let res: Response;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // OpenRouter 대시보드에서 앱을 구분하기 위한 선택 헤더.
        // HTTP 헤더 값은 ASCII만 허용되므로 한글 대신 영문 표기를 쓴다.
        "X-Title": "Cheongi-nuseol Fortune",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: "오늘의 운세를 하나 뽑아주세요." },
        ],
        max_tokens: 400,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    // 네트워크 오류나 시간 초과
    return NextResponse.json(
      { configured: true, error: "AI 응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요." },
      { status: 504 }
    );
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(`OpenRouter ${res.status}: ${detail.slice(0, 300)}`);
    const error =
      res.status === 401
        ? "OpenRouter 키가 올바르지 않습니다."
        : res.status === 429
          ? "요청이 많습니다. 잠시 후 다시 시도해 주세요."
          : "AI 운세를 받아오지 못했습니다.";
    return NextResponse.json({ configured: true, error }, { status: 502 });
  }

  const json = await res.json().catch(() => null);
  const content: unknown = json?.choices?.[0]?.message?.content;

  const fortune = typeof content === "string" ? parseFortune(content) : null;
  if (!fortune) {
    return NextResponse.json(
      { configured: true, error: "AI 응답을 읽지 못했습니다. 다시 시도해 주세요." },
      { status: 502 }
    );
  }

  return NextResponse.json({ configured: true, fortune, model });
}
