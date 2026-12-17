import { useState } from "react";
import { consentKey } from "../utils/diaryRepo";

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
    <section className="mb-4 rounded-card border border-line bg-surface p-5 text-ink shadow-soft">
      <p>제목, 감정, AI의 한마디는 AI(OpenAI)가 만들어요. 작성한 글은 분석을 위해 해외 서버로 전송되고 저장되지 않아요.</p>
      {choice === "true" ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-body-2 font-medium">AI 사용에 동의했어요</p>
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
