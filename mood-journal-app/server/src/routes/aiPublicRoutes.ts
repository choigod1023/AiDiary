import express, { Request, Response, NextFunction } from "express";
import {
  analyzeEntry,
  generateAIFeedback,
} from "../../utils/summaryUtils";
import { allowedOriginsAll } from "../allowedOrigins";

// 앱인토스(로그인 없는 기기 저장) 모드용 AI 경로.
// 일기 본문은 분석에만 쓰고 DB에 저장하지 않는다.
const router = express.Router();

const MAX_ENTRY_LENGTH = 3000;
const HOUR = 3600;
const DAY = 24 * HOUR;
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT) || 500;

function checkOrigin(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  if (process.env.NODE_ENV === "production" && (!origin || !allowedOriginsAll.includes(origin))) {
    return res.status(403).json({ error: "허용되지 않은 요청이에요." });
  }
  next();
}

function clientKey(req: Request): string {
  if (process.env.VERCEL) {
    const header = req.headers["x-vercel-forwarded-for"];
    const ip = (Array.isArray(header) ? header[0] : header)?.split(",")[0].trim();
    if (ip) return ip;
  }
  return req.socket.remoteAddress || "unknown";
}

const hits = new Map<string, { count: number; resetAt: number }>();
let nextCleanup = 0;

function incrementLocal(key: string, ttl: number): number {
  const now = Date.now();
  if (now >= nextCleanup) {
    for (const [id, hit] of hits) if (hit.resetAt <= now) hits.delete(id);
    nextCleanup = now + 60_000;
  }
  const hit = hits.get(key);
  if (hit && hit.resetAt > now) return ++hit.count;
  hits.set(key, { count: 1, resetAt: now + ttl * 1000 });
  return 1;
}

async function increment(key: string, ttl: number): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return incrementLocal(key, ttl);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, ttl, "NX"]]),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Upstash request failed");
    const [count, expiry] = await response.json();
    if (!Number.isSafeInteger(count?.result) || count.result < 1 ||
        ![0, 1].includes(expiry?.result) || count.error || expiry.error) {
      throw new Error("Invalid Upstash response");
    }
    return count.result;
  } catch {
    return incrementLocal(key, ttl);
  } finally {
    clearTimeout(timer);
  }
}

// AI를 실제로 부를 요청만 센다. 빈 본문과 안전 응답은 한도를 쓰지 않는다.
async function rateLimit(req: Request, res: Response): Promise<boolean> {
  const now = new Date();
  const seconds = Math.floor(now.getTime() / 1000);
  const date = now.toISOString().slice(0, 10);
  const ip = clientKey(req);
  const hourTTL = HOUR - (seconds % HOUR);
  const dayTTL = DAY - (seconds % DAY);
  const limits = [
    { key: `mj:ai:hour:${Math.floor(seconds / HOUR)}:${ip}`, ttl: hourTTL, max: 20 },
    { key: `mj:ai:day:${date}:${ip}`, ttl: dayTTL, max: 60 },
    { key: `mj:ai:global:${date}`, ttl: dayTTL, max: DAILY_LIMIT, global: true },
  ];

  for (const limit of limits) {
    if (await increment(limit.key, limit.ttl) > limit.max) {
      res.setHeader("Retry-After", String(limit.ttl));
      res.status(429).json({
        error: limit.global
          ? "오늘 AI 사용량이 많아 잠시 쉬고 있어요. 내일 다시 시도해 주세요."
          : "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.",
      });
      return false;
    }
  }
  return true;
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

router.post("/analyze", checkOrigin, async (req: Request, res: Response) => {
  const entry = readEntry(req, res);
  if (entry === null) return;
  if (!(await rateLimit(req, res))) return;
  const useAITitle = req.body?.useAITitle !== false;
  try {
    res.json(await analyzeEntry(entry, useAITitle));
  } catch (error) {
    console.error("AI analyze failed:", error);
    res.status(502).json({ error: "AI 분석에 실패했어요." });
  }
});

router.post("/feedback", checkOrigin, async (req: Request, res: Response) => {
  const entry = readEntry(req, res);
  if (entry === null) return;
  const emotion =
    typeof req.body?.emotion === "string" ? req.body.emotion.slice(0, 16) : "";
  if (hasRisk(entry)) {
    return res.json({ feedback: SAFETY_MESSAGE, safety: true });
  }
  if (!(await rateLimit(req, res))) return;
  try {
    const feedback = await generateAIFeedback(entry, emotion);
    res.json({ feedback, safety: false });
  } catch (error) {
    console.error("AI feedback failed:", error);
    res.status(502).json({ error: "AI 한마디를 만들지 못했어요." });
  }
});

export default router;
