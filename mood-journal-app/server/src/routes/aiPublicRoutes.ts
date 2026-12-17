import express, { Request, Response, NextFunction } from "express";
import {
  summarizeTitle,
  convertEmotionToEmoji,
  generateAIFeedback,
} from "../../utils/summaryUtils";

// 앱인토스(로그인 없는 기기 저장) 모드용 AI 경로.
// 일기 본문은 분석에만 쓰고 DB에 저장하지 않는다.
const router = express.Router();

const MAX_ENTRY_LENGTH = 5000;
const WINDOW_MS = 60 * 60 * 1000; // 1시간
const MAX_REQUESTS_PER_WINDOW = 30;

// 서버리스 인스턴스마다 따로 세는 간단한 제한. 인스턴스가 바뀌면 초기화된다.
const hits = new Map<string, { count: number; resetAt: number }>();

function clientKey(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : (forwarded || "").split(",")[0].trim();
  return ip || req.ip || "unknown";
}

function rateLimit(req: Request, res: Response, next: NextFunction) {
  const now = Date.now();
  const key = clientKey(req);
  const current = hits.get(key);
  if (!current || current.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    res.setHeader(
      "Retry-After",
      String(Math.ceil((current.resetAt - now) / 1000))
    );
    return res
      .status(429)
      .json({ error: "요청이 너무 많아요. 잠시 후 다시 시도해 주세요." });
  } else {
    current.count += 1;
  }
  if (hits.size > 10000) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }
  next();
}

function readEntry(req: Request, res: Response): string | null {
  const entry = typeof req.body?.entry === "string" ? req.body.entry.trim() : "";
  if (!entry) {
    res.status(400).json({ error: "일기 내용이 비어 있어요." });
    return null;
  }
  if (entry.length > MAX_ENTRY_LENGTH) {
    res
      .status(400)
      .json({ error: `일기는 ${MAX_ENTRY_LENGTH}자까지 분석할 수 있어요.` });
    return null;
  }
  return entry;
}

// 자살, 자해 위험 표현이 있으면 AI 대신 고정된 안전 안내를 돌려준다.
const RISK_PATTERNS = [
  /자살/,
  /자해/,
  /죽고\s*싶/,
  /죽어\s*버리/,
  /죽을\s*래/,
  /사라지고\s*싶/,
  /살기\s*싫/,
  /살고\s*싶지\s*않/,
  /목숨을\s*끊/,
  /손목을\s*긋/,
  /뛰어내리/,
];

const SAFETY_MESSAGE =
  "많이 힘든 하루였던 것 같아요. 지금 이 마음을 혼자 견디지 않아도 돼요. " +
  "자살예방상담전화 109(24시간), 청소년상담 1388에서 언제든 이야기를 들어 줘요. " +
  "위급하면 112나 119에 바로 연락해 주세요.";

function hasRisk(text: string): boolean {
  return RISK_PATTERNS.some((p) => p.test(text));
}

router.post("/analyze", rateLimit, async (req: Request, res: Response) => {
  const entry = readEntry(req, res);
  if (entry === null) return;
  const useAITitle = req.body?.useAITitle !== false;
  try {
    const [title, emotion] = await Promise.all([
      useAITitle ? summarizeTitle(entry) : Promise.resolve(undefined),
      convertEmotionToEmoji(entry),
    ]);
    res.json({ title, emotion });
  } catch (error) {
    console.error("AI analyze failed:", error);
    res.status(502).json({ error: "AI 분석에 실패했어요." });
  }
});

router.post("/feedback", rateLimit, async (req: Request, res: Response) => {
  const entry = readEntry(req, res);
  if (entry === null) return;
  const emotion =
    typeof req.body?.emotion === "string" ? req.body.emotion.slice(0, 16) : "";
  if (hasRisk(entry)) {
    return res.json({ feedback: SAFETY_MESSAGE, safety: true });
  }
  try {
    const feedback = await generateAIFeedback(entry, emotion);
    res.json({ feedback, safety: false });
  } catch (error) {
    console.error("AI feedback failed:", error);
    res.status(502).json({ error: "AI 한마디를 만들지 못했어요." });
  }
});

export default router;
