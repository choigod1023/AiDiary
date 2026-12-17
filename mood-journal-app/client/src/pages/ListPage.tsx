import { IS_TOSS } from "../config/target";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { diaryRepo } from "../utils/diaryRepo";
import { dayKey, formatMonthDay, parseDiaryDate } from "../utils/date";
import EmotionSelector from "../components/EmotionSelector";
import { useAuth } from "../contexts/AuthContext";

const badge = <span className="rounded-md bg-bg px-2 py-1 text-caption-3 font-medium text-sub">AI</span>;
const card = "rounded-card bg-surface p-5 shadow-soft sm:p-6";

export default function ListPage() {
  const { authState } = useAuth();
  const [filter, setFilter] = useState("");
  const { data: entries = [], isLoading, error } = useQuery({
    queryKey: ["diary-list"],
    queryFn: diaryRepo.getList,
    staleTime: 2 * 60 * 1000,
    enabled: authState.isAuthenticated && !authState.isLoading,
  });

  if (!authState.isLoading && !authState.isAuthenticated) {
    return <Navigate to="/login?from=/list" />;
  }

  const emotions = [...new Set(entries.map((entry) => entry.emotion?.trim()).filter(Boolean))];
  const selected = emotions.includes(filter) ? filter : "";
  const rows = entries
    .filter((entry) => !selected || entry.emotion?.trim() === selected)
    .map((entry) => ({ entry, date: parseDiaryDate(entry.date) }))
    .sort((a, b) => (b.date?.getTime() ?? -Infinity) - (a.date?.getTime() ?? -Infinity));
  const months = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.date ? dayKey(row.date).slice(0, 7) : "";
    if (!months.has(key)) months.set(key, []);
    months.get(key)!.push(row);
  }
  const year = dayKey(new Date()).slice(0, 4);

  return (
    <div className="animate-in mx-auto w-full min-w-0 max-w-2xl space-y-4 px-4 py-4 text-ink sm:space-y-6 sm:py-8">
      <h1 className="text-title-2 font-bold">일기 목록</h1>
      {authState.isLoading || isLoading ? (
        <p role="status" className={card}>일기를 불러오고 있어요.</p>
      ) : error ? (
        <p role="alert" className={card}>일기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      ) : !entries.length ? (
        <div className={card}>
          <p>아직 쓴 일기가 없어요.</p>
          <Link className="mt-2 inline-flex min-h-11 items-center text-body-2 font-medium text-primary hover:underline" to="/write">첫 일기 쓰기</Link>
        </div>
      ) : (
        <>
          <div role="group" aria-label="감정 필터" className="flex gap-2 overflow-x-auto p-1">
            {["", ...emotions].map((emotion) => (
              <button
                key={emotion}
                aria-pressed={selected === emotion}
                onClick={() => setFilter(emotion)}
                className="pressable grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-caption-1 font-medium aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary"
              >
                {emotion ? <EmotionSelector emotion={emotion} /> : <span className="px-4">전체</span>}
              </button>
            ))}
          </div>
          {IS_TOSS && rows.some(({ entry }) => entry.aiTitle || entry.aiEmotion) && (
            <p className="text-caption-2 text-sub">제목과 감정 이모지는 AI가 만들었어요</p>
          )}
          {Array.from(months, ([key, group]) => (
            <section key={key} className={card}>
              <h2 className="mb-4 text-caption-1 font-semibold tabular-nums text-sub">
                {key ? `${key.startsWith(year) ? "" : key.slice(0, 4) + "년 "}${Number(key.slice(5))}월` : "날짜 미상"}
              </h2>
              <ul className="space-y-3">
                {group.map(({ entry, date }) => (
                  <li key={entry.id}>
                    <Link className="pressable block rounded-2xl hover:opacity-80" to={`/detail/${entry.id}`}>
                      <EmotionSelector emotion={entry.emotion}>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-body-2 font-semibold">{entry.title || "제목 없음"}</span>
                          <span className="block truncate text-body-3 text-sub">{entry.entry?.trim().split(/\r?\n/, 1)[0]}</span>
                          <span className="flex items-center gap-2 text-caption-2 tabular-nums text-sub">
                            {date && formatMonthDay(date)}
                            {(entry.aiTitle || entry.aiEmotion || (!IS_TOSS && entry.emotion)) && badge}
                          </span>
                        </span>
                      </EmotionSelector>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
