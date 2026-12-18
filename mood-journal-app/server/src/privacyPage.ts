// 무드저널 개인정보 처리방침 (GET /privacy).
// 앱 동의 화면(client/src/components/AIConsent.tsx)의 국외 이전 7항목과 내용을 맞춘다.
// 근거와 변경 이력: wiki/toss-listing/privacy-policy-draft.md
export const PRIVACY_EFFECTIVE_DATE = "2026년 12월 18일";

const PENDING = "운영자 정보 준비 중";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

// 보호책임자 이름과 이메일은 공개 저장소에 쓰지 않고 Vercel 환경변수
// PRIVACY_OWNER_NAME, PRIVACY_CONTACT_EMAIL로 관리한다. 없으면 PENDING 문구를 보여 준다.
export function renderPrivacyHtml(env: NodeJS.ProcessEnv = process.env): string {
  const owner = escapeHtml(env.PRIVACY_OWNER_NAME?.trim() || PENDING);
  const email = escapeHtml(env.PRIVACY_CONTACT_EMAIL?.trim() || PENDING);
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>무드저널 개인정보 처리방침</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; background: #f7f6f2; color: #292b28; font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif; font-size: 16px; line-height: 1.7; word-break: keep-all; overflow-wrap: anywhere; }
  main { max-width: 720px; margin: 0 auto; padding: 24px 20px 48px; }
  h1 { font-size: 22px; line-height: 1.4; margin: 8px 0 4px; }
  h2 { font-size: 17px; margin: 32px 0 8px; }
  p, li { margin: 6px 0; }
  ul { padding-left: 20px; }
  .muted { color: #626661; font-size: 14px; }
  .card { background: #fff; border: 1px solid #e5e4df; border-radius: 16px; padding: 4px 16px; margin: 8px 0; }
  dl { margin: 8px 0; }
  dt { font-weight: 600; margin-top: 10px; }
  dd { margin: 2px 0 0; color: #4a4d49; }
  a { color: #24634f; }
</style>
</head>
<body>
<main>
<h1>무드저널 개인정보 처리방침</h1>
<p class="muted">시행일: ${PRIVACY_EFFECTIVE_DATE}</p>
<p>무드저널(이하 "앱")은 개인정보 보호법에 따라 이용자의 개인정보를 보호하고, 관련 고충을 빠르게 처리하기 위해 이 처리방침을 정해 공개해요.</p>

<h2>1. 개인정보의 처리 목적</h2>
<p>앱은 이용자가 AI 사용에 동의한 경우에만, 아래 목적으로 개인정보를 처리해요. 목적이 바뀌면 다시 동의를 받아요.</p>
<ul>
  <li>일기 제목 요약, 감정 이모지 분석, AI 한마디 생성</li>
  <li>과도한 요청을 막기 위한 요청 횟수 제한</li>
</ul>

<h2>2. 처리하는 개인정보 항목과 수집 방법</h2>
<ul>
  <li>AI 기능을 쓸 때 앱이 보내는 정보: 일기 본문, 한마디를 요청할 때의 감정 이모지</li>
  <li>AI 기능을 쓸 때 자동으로 생기는 정보: 접속 IP 주소</li>
  <li>받지 않는 정보: 이름, 연락처, 계정, 위치 정보. 앱은 로그인을 쓰지 않아요.</li>
</ul>
<p>일기는 이용자의 기기에만 저장되고, AI 기능을 쓰지 않으면 기기 밖으로 나가지 않아요.</p>

<h2>3. 개인정보의 보유 기간</h2>
<ul>
  <li>앱 서버: 일기 본문과 감정 이모지는 저장하지 않고, 응답을 만든 뒤 바로 버려요.</li>
  <li>IP 주소: 요청 횟수를 세는 데만 쓰고, 최대 하루 안에 지워요. 서버를 운영하는 Vercel의 접속 기록은 Vercel의 정책에 따라 보관돼요.</li>
  <li>OpenAI: 악용 방지를 위해 최대 30일 보관한 뒤 지워요. 법으로 더 보관해야 하는 경우는 예외예요. AI 모델 학습에는 쓰이지 않아요.</li>
  <li>이용자 기기: 이용자가 지우거나 앱을 삭제할 때까지 보관돼요.</li>
</ul>

<h2>4. 개인정보의 파기 절차와 방법</h2>
<ul>
  <li>보유 기간이 지난 정보는 바로 지워요. 서버의 요청 횟수 기록은 기간이 지나면 자동으로 지워져요.</li>
  <li>전자 파일 형태의 정보는 다시 살릴 수 없는 방법으로 지워요. 앱은 종이 문서로 개인정보를 처리하지 않아요.</li>
  <li>기기에 저장된 일기는 앱 설정의 "일기 전체 삭제"나 앱 삭제로 이용자가 직접 지울 수 있어요.</li>
</ul>

<h2>5. 개인정보의 제3자 제공</h2>
<p>앱은 이용자의 개인정보를 제3자에게 제공하지 않아요. 아래 6번의 처리 위탁과 7번의 국외 이전은 AI 기능을 제공하기 위한 것이에요.</p>

<h2>6. 개인정보 처리의 위탁</h2>
<div class="card">
<dl>
  <dt>Vercel Inc.</dt>
  <dd>위탁 업무: 앱 서버 운영, AI 요청 전달, 요청 횟수 제한</dd>
  <dt>OpenAI OpCo, L.L.C.</dt>
  <dd>위탁 업무: 일기 제목, 감정 이모지, AI 한마디 생성</dd>
</dl>
</div>

<h2>7. 개인정보의 국외 이전</h2>
<p>AI 기능을 위해 아래와 같이 개인정보를 국외로 보내요. 앱은 처음 일기를 쓸 때 같은 내용을 보여 주고 동의를 받아요.</p>
<div class="card">
<dl>
  <dt>이전받는 자와 연락처</dt>
  <dd>OpenAI OpCo, L.L.C. (연락처: <a href="https://openai.com/ko-KR/policies/kr-privacy-policy-addendum" rel="noopener">OpenAI 개인정보 처리방침 한국 부속서</a>)<br>Vercel Inc. (연락처: <a href="https://vercel.com/legal/privacy-notice" rel="noopener">Vercel 개인정보 처리방침</a>)</dd>
  <dt>이전 국가</dt>
  <dd>미국</dd>
  <dt>이전 일시와 방법</dt>
  <dd>AI 기능을 쓸 때마다(일기 저장, 한마디 요청) 암호화된 통신(HTTPS)으로 보내요.</dd>
  <dt>이전 항목</dt>
  <dd>일기 본문, 한마디를 요청할 때의 감정 이모지, 접속 IP 주소(요청 횟수 제한용, Vercel에만 보내요)</dd>
  <dt>이용 목적</dt>
  <dd>제목 요약, 감정 이모지 분석, AI 한마디 생성, 요청 횟수 제한</dd>
  <dt>보유 기간</dt>
  <dd>앱 서버는 일기를 저장하지 않고, IP 주소는 최대 하루 안에 지워요. OpenAI는 최대 30일 보관한 뒤 지워요(법으로 더 보관해야 하는 경우 제외).</dd>
  <dt>거부 방법과 거부 시 불이익</dt>
  <dd>동의하지 않아도 돼요. 처음 일기를 쓸 때 "AI 없이 쓸게요"를 고르거나, 설정에서 언제든 동의를 철회할 수 있어요. 거부하면 AI 제목, 감정, 한마디 없이 일기를 쓰고 저장할 수 있어요.</dd>
</dl>
</div>

<h2>8. 이용자의 권리와 행사 방법</h2>
<ul>
  <li>이용자는 언제든 개인정보의 열람, 정정, 삭제, 처리 정지를 요구하고, 동의를 철회할 수 있어요.</li>
  <li>일기는 기기에만 있으므로 앱에서 직접 보고, 고치고, 지울 수 있어요. 설정에서 백업 파일로 내보낼 수도 있어요.</li>
  <li>AI 사용 동의는 앱 설정에서 철회할 수 있어요. 철회한 뒤에는 정보를 보내지 않아요.</li>
  <li>앱 서버는 일기를 저장하지 않아서 서버에서 따로 지울 일기는 없어요. 그 밖의 요청은 아래 12번의 연락처로 보내 주세요. 지체 없이 처리해요.</li>
</ul>

<h2>9. 이용 연령</h2>
<p>앱은 만 19세 이상만 이용할 수 있어요. 만 14세 미만 아동의 개인정보는 받지 않아요.</p>

<h2>10. 자동으로 수집하는 장치의 설치와 운영, 거부</h2>
<ul>
  <li>앱은 쿠키를 쓰지 않아요.</li>
  <li>앱은 기기의 로컬 저장소에 일기, AI 사용 동의 여부, 첫 안내 확인 여부를 저장해요. 이 정보는 기기 밖으로 보내지 않아요.</li>
  <li>로컬 저장소의 정보는 앱 설정의 "일기 전체 삭제"나 앱 삭제로 지울 수 있어요.</li>
</ul>

<h2>11. 개인정보의 안전성 확보 조치</h2>
<ul>
  <li>모든 전송은 암호화된 통신(HTTPS)으로 해요.</li>
  <li>일기 본문은 서버에 저장하지 않아요.</li>
  <li>AI 요청은 허용된 출처에서만 받고, 요청 횟수를 제한해요.</li>
  <li>AI 서비스 인증키는 서버의 환경변수로만 보관하고, 앱이나 공개 저장소에 두지 않아요.</li>
</ul>

<h2>12. 개인정보 보호책임자</h2>
<div class="card">
<dl>
  <dt>이름</dt>
  <dd>${owner}</dd>
  <dt>이메일</dt>
  <dd>${email}</dd>
</dl>
</div>

<h2>13. 권익침해 구제 방법</h2>
<p>개인정보 침해에 대한 상담이나 신고가 필요하면 아래 기관에 문의할 수 있어요.</p>
<ul>
  <li>개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)</li>
  <li>개인정보침해신고센터: 118 (privacy.kisa.or.kr)</li>
  <li>대검찰청: 1301 (www.spo.go.kr)</li>
  <li>경찰청: 182 (ecrm.police.go.kr)</li>
</ul>

<h2>14. 처리방침의 변경</h2>
<p>이 처리방침을 바꾸면 시행 7일 전부터 이 페이지에 바뀐 내용과 시행일을 알려요. 이용자 권리에 중요한 변경은 30일 전부터 알려요.</p>

<h2>15. 시행일</h2>
<p>이 처리방침은 ${PRIVACY_EFFECTIVE_DATE}부터 적용해요.</p>
</main>
</body>
</html>
`;
}
