import { useState } from "react";
import { consentKey } from "../utils/diaryRepo";

// 개인정보 국외 이전 고지 항목. 근거: OpenAI 한국 개인정보 처리방침 부록, API 데이터 안내(악용 감시 기록 최대 30일),
// Vercel 함수 기본 지역(iad1, 미국). 2026-12-18 확인, wiki/apps-in-toss-port.md 참고.
const TRANSFER_ITEMS: [string, string][] = [
  ["이전받는 자", "OpenAI OpCo, L.L.C.(연락처: openai.com/ko-KR/policies/kr-privacy-policy-addendum), 전달 서버 Vercel Inc.(연락처: vercel.com/legal/privacy-notice)"],
  ["이전 국가", "미국"],
  ["이전 일시와 방법", "AI 기능을 쓸 때마다(일기 저장, 한마디 요청) 암호화된 통신(HTTPS)으로 보내요"],
  ["이전 항목", "일기 본문, 한마디를 요청할 때의 감정 이모지, 접속 IP 주소(요청 횟수 제한용, Vercel에만 보내요)"],
  ["이용 목적", "제목 요약, 감정 이모지 분석, AI 한마디 생성, 요청 횟수 제한"],
  ["보유 기간", "저희 서버는 일기를 저장하지 않고, IP 주소는 요청 횟수를 세는 데만 쓴 뒤 최대 하루 안에 지워요. OpenAI는 악용 방지를 위해 최대 30일 보관한 뒤 지워요(법으로 더 보관해야 하는 경우 제외)"],
  ["거부 방법과 불이익", "동의하지 않아도 되고, 설정에서 언제든 철회할 수 있어요. 동의하지 않으면 AI 제목, 감정, 한마디 없이 일기를 쓰고 저장할 수 있어요"],
];

export default function AIConsent({ onChange }: { onChange?: (allowed: boolean) => void }) {
  const [choice, setChoice] = useState(() => localStorage.getItem(consentKey));
  function choose(allowed: boolean) {
    try {
      localStorage.setItem(consentKey, String(allowed));
      setChoice(String(allowed));
      onChange?.(allowed);
    } catch {
      alert("선택을 저장하지 못했어요. 기기 저장 공간을 확인해 주세요.");
    }
  }

  return (
    <section aria-labelledby="ai-consent-title" className="mb-4 rounded-card border border-line bg-surface p-5 text-ink shadow-soft">
      <h2 id="ai-consent-title" className="text-body-2 font-semibold">AI 사용과 개인정보 국외 이전 동의</h2>
      <p className="mt-2 text-body-3">
        제목, 감정, AI의 한마디는 생성형 AI(OpenAI)가 만들어요. 이를 위해 작성한 일기가 해외로 전송돼요.
      </p>
      <dl className="mt-3 space-y-2 text-caption-1">
        {TRANSFER_ITEMS.map(([term, detail]) => (
          <div key={term} className="grid gap-0.5 sm:grid-cols-[7.5rem_1fr] sm:gap-2">
            <dt className="font-semibold text-ink">{term}</dt>
            <dd className="break-words text-sub">{detail}</dd>
          </div>
        ))}
      </dl>
      {choice === "true" ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-body-2 font-medium">AI 사용과 국외 이전에 동의했어요</p>
          <button type="button" className="min-h-11 px-2 text-caption-1 text-sub" onClick={() => choose(false)}>동의 철회</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className="min-h-11 rounded-xl px-3 text-primary" onClick={() => choose(true)}>동의해요</button>
          <button type="button" aria-pressed={choice === "false"} className="min-h-11 rounded-xl px-3 text-sub aria-pressed:bg-bg" onClick={() => choose(false)}>AI 없이 쓸게요</button>
        </div>
      )}
    </section>
  );
}
