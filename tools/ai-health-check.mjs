// moodjournal 운영 AI 점검 (매일 실행, Windows 작업 스케줄러)
// OpenAI 잔액이 바닥나거나 키가 막히면 /api/ai/analyze 가 502를 돌려준다.
// 정상이면 디지스트 대기열에 한 줄, 이상이면 Discord로 바로 알린다.
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const HOME = os.homedir();
const PY = path.join(HOME, "AppData/Local/Python/pythoncore-3.14-64/python.exe");
const NOTIFY = path.join(HOME, ".claude/skills/ai-audit/notify_discord.py");
const URL = "https://ai-diary-server.vercel.app/api/ai/analyze";

function notify(mode, text) {
  try {
    execFileSync(PY, [NOTIFY, mode, "moodjournal", text], { stdio: "inherit" });
  } catch (e) {
    console.error("notify failed:", e.message);
  }
}

let status = 0;
let detail = "";
try {
  const res = await fetch(URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://moodjournal.apps.tossmini.com",
    },
    body: JSON.stringify({ entry: "오늘은 평범한 하루였어요.", useAITitle: true }),
    signal: AbortSignal.timeout(30000),
  });
  status = res.status;
  detail = (await res.text()).slice(0, 120);
} catch (e) {
  detail = String(e.message || e).slice(0, 120);
}

const day = new Date().toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
if (status === 200) {
  notify("queue", `${day} AI 점검 정상(200)`);
} else if (status === 429) {
  notify("queue", `${day} AI 점검: 요청 제한(429), 사용량이 많음`);
} else {
  notify(
    "now",
    `AI 점검 실패(${status || "연결 오류"}). OpenAI 잔액 소진이나 키 문제일 수 있어요. platform.openai.com 결제 화면과 Vercel 로그를 확인해 주세요. ${detail}`
  );
}
console.log(day, status, detail);
