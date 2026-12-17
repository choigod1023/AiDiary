import { IS_TOSS } from "../config/target";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { DiaryEntry } from "../types/diary";
import { dayKey, formatMonthDay, parseDiaryDate } from "../utils/date";

interface Props {
  entries: DiaryEntry[];
  getMood: (emotion: string) => { emoji: string; background: string };
}

export default function MoodCalendar({ entries, getMood }: Props) {
  const today = dayKey(new Date());
  const [month, setMonth] = useState(() => new Date(today.slice(0, 7) + "-01"));
  const year = month.getUTCFullYear();
  const index = month.getUTCMonth();
  const offset = (month.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();

  // 홈과 같이 하루에 여러 편을 썼다면 마지막 일기를 보여 줘요.
  const byDay = new Map<string, { entry: DiaryEntry; time: number }>();
  for (const entry of entries) {
    const date = parseDiaryDate(entry.date);
    if (!date) continue;
    const key = dayKey(date);
    if (date.getTime() > (byDay.get(key)?.time ?? -Infinity)) {
      byDay.set(key, { entry, time: date.getTime() });
    }
  }

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <h2 aria-live="polite" className="text-title-3 tabular-nums font-semibold">{year}년 {index + 1}월</h2>
        <div className="flex gap-1">
          {[-1, 1].map((step) => (
            <button
              key={step}
              type="button"
              aria-label={step < 0 ? "이전 달" : "다음 달"}
              onClick={() => setMonth(new Date(Date.UTC(year, index + step, 1)))}
              className="pressable grid min-h-11 min-w-11 place-items-center rounded-xl text-sub hover:bg-bg"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={step < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className="-mx-4 grid grid-cols-7 justify-center gap-x-[4px] gap-y-1 xs:grid-cols-[repeat(7,minmax(44px,1fr))] text-center text-caption-1 tabular-nums sm:mx-0 sm:gap-2">
        {Array.from("월화수목금토일", (day) => (
          <span key={day} className="pb-2 text-caption-3 text-sub">{day}</span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1;
          const key = dayKey(new Date(Date.UTC(year, index, day)));
          const entry = byDay.get(key)?.entry;
          const isToday = key === today;
          const props = {
            style: i === 0 ? { gridColumnStart: offset + 1 } : undefined,
            "aria-current": isToday ? "date" as const : undefined,
          };
          const cell = `flex min-h-14 flex-col items-center rounded-xl pt-1 sm:min-h-16 ${isToday ? "ring-2 ring-inset ring-primary font-semibold text-primary" : ""}`;
          if (!entry) return <span key={key} {...props} className={cell}>{day}</span>;

          const mood = getMood(entry.emotion);
          return (
            <Link
              key={key}
              {...props}
              to={`/detail/${entry.id}`}
              aria-label={`${formatMonthDay(key)} ${mood.emoji} 일기 보기`}
              className={`pressable ${cell} ${IS_TOSS && entry.aiEmotion ? "min-h-20" : ""} ${mood.background} hover:opacity-80`}
            >
              {day}
              {IS_TOSS && entry.aiEmotion && <span className="rounded-md bg-bg px-1 text-caption-3 text-sub">AI</span>}
              <span className="text-title-3">{mood.emoji}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
