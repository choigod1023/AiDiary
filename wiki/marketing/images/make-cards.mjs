// Generates marketing card HTML files and renders them to PNG with headless Chrome (CDP).
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = "C:/Users/user/AiDiary";
const SHOT = (n) => pathToFileURL(`${ROOT}/wiki/toss-listing/${n}`).href;
const ICON = SHOT("app-icon-600.png");
const FONT = pathToFileURL(`${ROOT}/mood-journal-app/client/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2`).href;
const OUT = `${ROOT}/wiki/marketing/images`;
const WORK = "C:/Users/user/AppData/Local/Temp/claude/s/028220934644/scratchpad/mk/html";
mkdirSync(WORK, { recursive: true });

const css = `
@font-face { font-family: P; src: url("${FONT}") format("woff2"); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: P, sans-serif; color: #1f2a26; -webkit-font-smoothing: antialiased; word-break: keep-all; }
.card { position: relative; overflow: hidden; background: #f6f4ef; }
.brand { display: flex; align-items: center; gap: 18px; font-weight: 700; font-size: 34px; color: #23634f; }
.brand img { width: 64px; height: 64px; border-radius: 16px; }
.eyebrow { font-size: 30px; font-weight: 600; color: #23634f; letter-spacing: -0.5px; }
h1 { font-size: 66px; line-height: 1.25; font-weight: 800; letter-spacing: -2px; }
.sub { font-size: 32px; line-height: 1.5; color: #5b6661; font-weight: 500; letter-spacing: -0.5px; }
.phone { position: absolute; border-radius: 48px; background: #fff; padding: 14px; box-shadow: 0 30px 80px rgba(35,99,79,.22); }
.phone img { display: block; width: 100%; border-radius: 36px; }
.blob { position: absolute; border-radius: 50%; filter: blur(2px); }
.foot { position: absolute; font-size: 28px; color: #5b6661; font-weight: 600; }
.pill { display: inline-block; background: #23634f; color: #fff; border-radius: 999px; padding: 16px 30px; font-size: 30px; font-weight: 700; }
`;

const blobs = `
<div class="blob" style="width:520px;height:520px;right:-160px;top:-180px;background:#fdf0c9"></div>
<div class="blob" style="width:460px;height:460px;left:-200px;bottom:-200px;background:#dcefe6"></div>`;

// Square card: text on the left, phone on the right (cropped at bottom)
function square({ eyebrow, title, sub, shot, foot }) {
  return `<div class="card" style="width:1080px;height:1080px">${blobs}
  <div style="position:absolute;left:72px;top:72px" class="brand"><img src="${ICON}">무드저널</div>
  <div style="position:absolute;left:72px;top:250px;width:470px">
    <div class="eyebrow">${eyebrow}</div>
    <h1 style="margin-top:22px">${title}</h1>
    <p class="sub" style="margin-top:30px">${sub}</p>
  </div>
  <div class="phone" style="width:430px;left:590px;top:150px"><img src="${SHOT(shot)}"></div>
  <div class="foot" style="left:72px;bottom:64px">${foot}</div>
</div>`;
}

const FOOT = "토스에서 ‘무드저널’을 검색해 보세요";

const cards = {
  "insta-1-intro.png": [1080, 1080, square({
    eyebrow: "토스 미니앱으로 나왔어요",
    title: "적기만 하면<br>제목과 감정은<br>AI가 붙여 줘요",
    sub: "오늘 있었던 일을 편하게 쓰면 짧은 제목과 감정 이모지가 함께 정리돼요.",
    shot: "screenshot-1-home.png", foot: FOOT })],
  "insta-2-feedback.png": [1080, 1080, square({
    eyebrow: "AI의 한마디",
    title: "내 일기에<br>건네는<br>짧은 한마디",
    sub: "저장한 뒤 ‘한마디 듣기’를 누르면 일기를 읽고 공감의 말을 건네요.",
    shot: "screenshot-2-detail.png", foot: FOOT })],
  "insta-3-stats.png": [1080, 1080, square({
    eyebrow: "감정 통계",
    title: "감정 달력으로<br>마음의 흐름을<br>돌아봐요",
    sub: "감정 달력, 감정 비율, 감정 추이를 한 화면에서 볼 수 있어요.",
    shot: "screenshot-4-stats.png", foot: FOOT })],
  "insta-4-privacy.png": [1080, 1080, square({
    eyebrow: "로그인 없이",
    title: "일기는<br>이 기기에만<br>저장돼요",
    sub: "AI 사용은 처음에 직접 고를 수 있어요. 동의하지 않아도 일기는 그대로 쓸 수 있어요.",
    shot: "screenshot-3-list.png", foot: FOOT })],
  "insta-portrait-overview.png": [1080, 1350, `<div class="card" style="width:1080px;height:1350px">${blobs}
  <div style="position:absolute;left:80px;top:80px" class="brand"><img src="${ICON}">무드저널</div>
  <div style="position:absolute;left:80px;top:210px;width:920px">
    <div class="eyebrow">AI가 제목과 감정을 정리해 주는 일기장</div>
    <h1 style="margin-top:22px;font-size:72px">오늘 마음, 적어 두기만 하세요</h1>
  </div>
  <div class="phone" style="width:400px;left:90px;top:480px;transform:rotate(-4deg)"><img src="${SHOT("screenshot-1-home.png")}"></div>
  <div class="phone" style="width:400px;left:580px;top:440px;transform:rotate(4deg)"><img src="${SHOT("screenshot-4-stats.png")}"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(rgba(246,244,239,0),#f6f4ef 45%)"></div>
  <div style="position:absolute;left:80px;bottom:150px;font-size:30px;color:#5b6661;font-weight:600;line-height:1.6">
    무료, 로그인 없이, 기기에 저장
  </div>
  <div style="position:absolute;left:80px;bottom:60px" class="pill">토스에서 ‘무드저널’ 검색하기</div>
</div>`],
};


const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=9335", `--user-data-dir=${mkdtempSync(join(tmpdir(), "mjc-"))}`, "--hide-scrollbars", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
let ws;
for (let i = 0; i < 40 && !ws; i++) { await new Promise(r => setTimeout(r, 300)); try { const l = await (await fetch("http://127.0.0.1:9335/json")).json(); const p = l.find(t => t.type === "page"); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {} }
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0; const pend = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

for (const [name, [w, h, body]] of Object.entries(cards)) {
  const file = join(WORK, name.replace(".png", ".html"));
  writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: pathToFileURL(file).href });
  await new Promise(r => setTimeout(r, 1200));
  const fonts = (await send("Runtime.evaluate", { expression: "document.fonts.check('40px P')" })).result.result.value;
  const r = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  writeFileSync(join(OUT, name), Buffer.from(r.result.data, "base64"));
  console.log(name, w, h, "font", fonts);
}
ws.close(); proc.kill();
