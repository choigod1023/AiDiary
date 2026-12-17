import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import AIConsent from "../components/AIConsent";
import { clearEntries, diaryRepo, mergeBackup } from "../utils/diaryRepo";
import { dayKey } from "../utils/date";

export default function SettingsPage() {
  const client = useQueryClient();
  const [message, setMessage] = useState("");
  const [reading, setReading] = useState(false);

  async function download() {
    try {
      const entries = await diaryRepo.getList();
      const blob = new Blob([JSON.stringify(entries)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "moodjournal-backup-" + dayKey(new Date()).replace(/-/g, "") + ".json";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setMessage("백업 파일을 만들지 못했어요.");
    }
  }

  async function restore(file: File) {
    setReading(true);
    try {
      const { added, total } = mergeBackup(await file.text());
      client.removeQueries();
      setMessage(added + "편을 추가했어요. 지금까지 총 " + total + "편을 기록했어요.");
    } catch {
      setMessage("가져오지 못했어요. 백업 파일과 기기 저장 공간을 확인해 주세요.");
    } finally {
      setReading(false);
    }
  }

  function erase() {
    if (!window.confirm("기기에 저장된 일기를 모두 삭제할까요? 삭제하면 되돌릴 수 없어요.")) return;
    try {
      clearEntries();
      client.removeQueries();
      setMessage("일기를 모두 삭제했어요.");
    } catch {
      setMessage("일기를 삭제하지 못했어요.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 py-4 text-ink">
      <h1 className="text-title-2 font-bold">설정</h1>
      <section className="space-y-4 rounded-card bg-surface p-5 shadow-soft">
        <h2 className="text-title-3 font-semibold">일기 백업</h2>
        <p className="text-sub">앱을 삭제하면 기기에 저장된 일기도 지워져요. 가끔 백업해 주세요.</p>
        <button className="min-h-11 text-primary" onClick={download}>백업 내보내기</button>
        <p className="text-sub">같은 ID의 일기는 기기에 있는 내용을 유지해요.</p>
        <label className="block text-body-2 font-semibold text-primary">
          백업 가져오기
          <input className="mt-2 block min-h-11 w-full text-ink" type="file" accept=".json,application/json" disabled={reading}
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void restore(file);
            }} />
        </label>
        <button className="min-h-11 border-t border-line text-sub" disabled={reading} onClick={erase}>일기 전체 삭제</button>
        <p role="status">{reading ? "일기를 가져오고 있어요." : message}</p>
      </section>
      <AIConsent />
    </div>
  );
}
