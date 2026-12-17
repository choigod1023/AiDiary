import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import type { DiaryEntry } from "../types/diary";
import { api, diaryApi } from "../utils/api";
import MoodCalendar from "../components/MoodCalendar";
import EmotionChart from "../components/EmotionChart";
import StatsChart from "../components/StatsChart";

const card = "min-w-0 rounded-card bg-surface p-5 shadow-soft sm:p-6";
const badge = <span className="rounded-md bg-bg px-2 py-1 text-xs font-medium text-sub">AI</span>;

const moods = [
  { keys: ["happy", "joy", "행복", "기쁨"], faces: "😊😄😁😀🥰😍🙂😆🥳😂", background: "bg-mood-happy" },
  { keys: ["sad", "슬픔", "우울"], faces: "😢😭😞😔🥲☹", background: "bg-mood-sad" },
  { keys: ["angry", "분노", "화남", "짜증"], faces: "😠😡🤬😤", background: "bg-mood-angry" },
  { keys: ["anxious", "불안", "걱정", "긴장"], faces: "😰😟😥", background: "bg-mood-anxious" },
  { keys: ["fear", "두려움"], faces: "😨😱", background: "bg-mood-anxious" },
  { keys: ["calm", "평온", "편안함", "안정"], faces: "😌☺🌿", background: "bg-mood-calm" },
  { keys: ["surprised", "놀람"], faces: "😮😲", background: "bg-mood-happy" },
  { keys: ["disgust", "혐오"], faces: "🤢", background: "bg-mood-angry" },
  { keys: ["neutral", "보통", "중립"], faces: "😐", background: "bg-mood-neutral" },
  { keys: ["anticipation", "기대", "설렘"], faces: "🤩", background: "bg-mood-happy" },
];

function getMood(emotion: string) {
  const value = emotion?.trim().toLowerCase() || "";
  const face = Array.from(value)[0];
  const mood = moods.find(({ keys, faces }) => keys.includes(value) || (face && faces.includes(face)));
  return {
    label: mood && /^[a-z]+$/.test(value) ? mood.keys.find(key => /[가-힣]/.test(key))! : emotion,
    emoji: /\p{Extended_Pictographic}/u.test(value) ? value : mood ? Array.from(mood.faces)[0] : "📝",
    background: mood?.background ?? "bg-mood-neutral",
  };
}

function readTheme() {
  const styles = getComputedStyle(document.documentElement);
  const token = (name: string) => styles.getPropertyValue(name).trim();
  return {
    font: { family: '"Pretendard Variable", Pretendard, sans-serif', size: 12 },
    text: token("--text-sub"),
    grid: token("--border"),
    ink: token("--text"),
    surface: token("--surface"),
    motion: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    moodColor: (background: string) => token(background.replace("bg-", "--")),
  };
}

export type ChartTheme = ReturnType<typeof readTheme>;
export type EmotionRow = { key: string; label: string; value: number; color: string };

// getList는 첫 페이지의 일기만 반환하고 전체 편수는 생략해요.
const pageSize = 10;
async function getHistory(signal: AbortSignal) {
  const older: DiaryEntry[] = [];
  for (let page = 2; ; page++) {
    const result = await api.get("api/diary", {
      searchParams: { page, limit: pageSize }, signal,
    }).json<{
      entries: (DiaryEntry & { entryId?: number })[];
      total: number;
      totalPages: number;
    }>();
    for (const entry of result.entries) {
      older.push({ ...entry, id: entry.entryId ?? entry.id });
    }
    if (page >= result.totalPages || !result.entries.length) {
      return { older, total: result.total };
    }
  }
}

export default function StatsPage() {
  const { authState } = useAuth();
  const enabled = authState.isAuthenticated && !authState.isLoading;
  const list = useQuery({
    queryKey: ["diary-list"],
    queryFn: diaryApi.getList,
    staleTime: 2 * 60 * 1000,
    enabled,
  });
  const hasMore = list.data?.length === pageSize;
  const history = useQuery({
    queryKey: ["diary-list", "history", list.dataUpdatedAt],
    queryFn: ({ signal }) => getHistory(signal),
    enabled: enabled && hasMore,
    staleTime: 2 * 60 * 1000,
  });
  const entries = [...(list.data ?? []), ...(history.data?.older ?? [])];
  const total = hasMore ? history.data?.total : list.data?.length;
  const stats = useQuery({
    queryKey: ["emotion-stats"],
    queryFn: diaryApi.getEmotionStats,
    enabled,
  });

  const [theme, setTheme] = useState(readTheme);
  useEffect(() => {
    const update = () => setTheme(readTheme());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  if (authState.isLoading) return <p role="status" className={card}>로그인 정보를 확인하고 있어요.</p>;
  if (!authState.isAuthenticated) return <Navigate to="/login?from=/stats" />;

  const rows = Object.entries(stats.data?.averageEmotions ?? {})
    .filter(([, value]) => Number.isFinite(value) && value > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => {
      const mood = getMood(key);
      return { key, value, ...mood, color: theme.moodColor(mood.background) };
    });
  const top = rows[0];
  const trends = stats.data?.emotionTrends ?? [];

  return (
    <div className="animate-in mx-auto w-full min-w-0 max-w-2xl space-y-4 px-4 py-4 text-ink sm:space-y-6 sm:py-8">
      <h1 className="text-2xl font-semibold">감정 통계</h1>
      <section aria-label="감정 캘린더" className={card}>
        {list.data ? <MoodCalendar entries={entries} getMood={getMood} /> : list.error ? (
          <p role="alert">일기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
        ) : <p role="status">일기를 불러오고 있어요.</p>}
        {hasMore && history.isLoading && <p role="status" className="mt-3 text-sm text-sub">이전 일기를 불러오고 있어요.</p>}
        {history.error && <p role="alert" className="mt-3 text-sm text-sub">이전 일기를 불러오지 못해 최근 10편만 보여 드려요.</p>}
      </section>
      <p className="flex items-center gap-2 text-sm text-sub">{badge} AI가 일기 내용을 분석한 결과예요</p>
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        <section className={card}>
          <h2 className="text-sm text-sub">총 일기 수</h2>
          <p className="mt-4 text-3xl font-semibold tabular-nums">
            {total !== undefined ? <>{total}<span className="ml-1 text-base">편</span></> : "—"}
          </p>
        </section>
        <section className={card}>
          <h2 className="flex flex-wrap items-center gap-1 text-sm text-sub">가장 많이 느낀 감정 {badge}</h2>
          <p className="mt-3 flex flex-wrap items-center gap-2 font-semibold">
            {top ? <><span aria-hidden="true" className="text-4xl">{top.emoji}</span>{top.label}</> : "—"}
          </p>
        </section>
      </div>
      {stats.isLoading ? <p role="status" className={card}>감정 통계를 불러오고 있어요.</p>
        : stats.error ? <p role="alert" className={card}>감정 통계를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
        : !top ? <p className={card}>아직 분석한 감정이 없어요.</p> : (
          <>
            <section className={card}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">평균 감정 비율 {badge}</h2>
              <EmotionChart rows={rows} theme={theme} />
            </section>
            <section className={card}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">감정 추이 {badge}</h2>
              <StatsChart emotionData={trends} rows={rows.slice(0, 5)} theme={theme} />
            </section>
          </>
        )}
    </div>
  );
}
