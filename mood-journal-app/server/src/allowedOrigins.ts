// 공통 허용 Origin 구성 (환경변수로 확장 가능)
const defaultAllowedOrigins = [
  "https://ai-diary-eight-drab.vercel.app",
  "https://ai-diary-server.vercel.app",
  "https://choigod1023.p-e.kr",
  "http://choigod1023.p-e.kr",
  "http://choigod1023.p-e.kr:5173",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5000",
  // 앱인토스 미니앱 (appName: moodjournal)
  "https://moodjournal.apps.tossmini.com",
  "https://moodjournal.private-apps.tossmini.com",
];
const extraOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
export const allowedOriginsAll: string[] = Array.from(
  new Set([...defaultAllowedOrigins, ...extraOrigins])
);
