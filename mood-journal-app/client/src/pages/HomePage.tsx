import { IS_TOSS } from "../config/target";
import { formatMonthDay, parseDiaryDate } from "../utils/date";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useIsDesktop } from "../hooks/useResponsive";
import { useAuth } from "../contexts/AuthContext";
import { diaryRepo } from "../utils/diaryRepo";
import type { DiaryEntry } from "../types/diary";
import EmotionSelector from "../components/EmotionSelector";
import HomeMobile from "./HomeMobile";
import HomeDesktop from "./HomeDesktop";

const weekdays = ["월", "화", "수", "목", "금", "토", "일"];
const dayMs = 86400000;
const introKey = "mj_intro_v1";
const seoulOffset = 9 * 3600000;
const dayNumber = (time: number) => Math.floor((time + seoulOffset) / dayMs);
function safeTime(value: string) {
  return parseDiaryDate(value)?.getTime() ?? -Infinity;
}

function greeting(hour: number) {
  if (hour < 5) return "늦은 밤이에요";
  if (hour < 12) return "좋은 아침이에요";
  if (hour < 18) return "좋은 오후예요";
  return "편안한 저녁 보내세요";
}

const card = "min-w-0 rounded-card bg-surface p-5 shadow-soft sm:p-6";
const badge = <span className="rounded-md bg-bg px-2 py-1 text-caption-3 font-medium text-sub">AI</span>;

export default function HomePage() {
  const Grid = useIsDesktop() ? HomeDesktop : HomeMobile;
  const { authState } = useAuth();
  const [now, setNow] = useState(Date.now);
  const [data, setData] = useState<{ entries: DiaryEntry[]; total: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (authState.isLoading || !authState.isAuthenticated) {
      setData(null);
      setFailed(false);
      return;
    }
    let mounted = true;
    Promise.all([diaryRepo.getList(), diaryRepo.getEmotionStats()])
      .then(([list, stats]) => {
        if (!mounted) return;
        const entries = [...list].sort((a, b) => safeTime(b.date) - safeTime(a.date));
        setData({ entries, total: stats.totalEntries });
      })
      .catch((error) => {
        console.error("Failed to load data:", error);
        if (mounted) setFailed(true);
      });
    return () => { mounted = false; };
  }, [authState.isAuthenticated, authState.isLoading]);

  const [introSeen, setIntroSeen] = useState(() => localStorage.getItem(introKey) === "true");

  const today = dayNumber(now);
  const monday = today - (new Date(today * dayMs).getUTCDay() + 6) % 7;
  const byDay = new Map<number, DiaryEntry>();
  for (const entry of data?.entries ?? []) {
    const day = dayNumber(safeTime(entry.date));
    if (!byDay.has(day)) byDay.set(day, entry);
  }
  // 오늘 아직 쓰지 않았다면 어제까지 이어진 기록을 보여 줘요.
  const last = byDay.has(today) ? today : today - 1;
  let streak = 0;
  while (byDay.has(last - streak)) streak++;

  const recent = data?.entries.slice(0, 3) ?? [];

  return (
    <div className="animate-in mx-auto w-full max-w-5xl flex-1 space-y-4 px-4 py-4 text-ink sm:space-y-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-card bg-surface px-6 py-8 shadow-soft sm:p-10">
        {IS_TOSS && (
          <Link to="/settings" aria-label="설정" className="pressable absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-sub hover:text-ink">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M10 2h4l.5 2.4 1.8.8 2.1-1.3 2.8 2.8-1.3 2.1.7 1.7L23 11v3l-2.4.5-.7 1.7 1.3 2.1-2.8 2.8-2.1-1.3-1.8.8L14 23h-4l-.5-2.4-1.8-.8-2.1 1.3-2.8-2.8 1.3-2.1-.7-1.7L1 14v-3l2.4-.5.7-1.7-1.3-2.1 2.8-2.8 2.1 1.3 1.8-.8Z" />
              <circle cx="12" cy="12" r="3.5" />
            </svg>
          </Link>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-80 blur-3xl">
          <div className="absolute -left-12 -top-24 h-72 w-1/2 rounded-full bg-mood-happy" />
          <div className="absolute -bottom-28 left-1/4 h-72 w-1/2 rounded-full bg-mood-calm" />
          <div className="absolute -right-12 -top-16 h-72 w-1/2 rounded-full bg-mood-anxious" />
        </div>
        <p className="text-body-3 font-medium text-sub">{greeting(new Date(now + seoulOffset).getUTCHours())}</p>
        <h1 className="mt-2 text-title-1 font-bold">오늘 마음은 어때요?</h1>
        <Link to="/write" className="pressable mt-6 flex min-h-14 items-center justify-center rounded-2xl bg-primary px-8 text-body-2 font-semibold text-surface hover:opacity-90 sm:w-fit">
          오늘 기록하기
        </Link>
      </section>

      {IS_TOSS && !introSeen && (
        <section aria-label="처음 안내" className="rounded-card border border-line bg-surface p-5 shadow-soft">
          <p className="text-body-2 font-semibold">MoodJournal은 만 19세 이상이 쓰는 일기 앱이에요.</p>
          <p className="mt-2 text-body-3 text-sub">일기는 이 기기에만 저장돼요. AI 기능은 첫 일기를 쓸 때 동의를 받은 뒤에만 써요.</p>
          <button type="button" className="mt-3 min-h-11 rounded-xl px-3 text-primary" onClick={() => {
            try { localStorage.setItem(introKey, "true"); } catch { /* 저장이 안 돼도 이번에는 닫아요. */ }
            setIntroSeen(true);
          }}>확인했어요</button>
        </section>
      )}

      {!authState.isAuthenticated ? (
        <p className={card}>로그인하면 최근 일기와 이번 주 감정을 모아 볼 수 있어요.</p>
      ) : failed || !data ? (
        <p role="status" className={card}>{failed ? "기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." : "기록을 불러오고 있어요"}</p>
      ) : (
        <Grid>
          <section className={card}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-title-3 font-semibold">최근 일기</h2>
              <Link className="inline-flex min-h-11 items-center text-body-3 font-medium text-primary hover:underline" to="/list">전체 보기</Link>
            </div>
            <ul className="space-y-3">
              {recent.map((entry) => (
                <li key={entry.id}>
                  <Link className="pressable block rounded-2xl hover:opacity-80" to={`/detail/${entry.id}`}>
                    <EmotionSelector emotion={entry.emotion}>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body-2 font-semibold">{entry.title || "제목 없음"}</span>
                        <span className="line-clamp-2 text-body-3 text-sub">{entry.entry}</span>
                        <span className="flex items-center gap-2 text-caption-2 tabular-nums text-sub">
                          {formatMonthDay(entry.date)}
                          {(entry.aiTitle || entry.aiEmotion || (!IS_TOSS && entry.emotion)) && badge}
                        </span>
                      </span>
                    </EmotionSelector>
                  </Link>
                </li>
              ))}
            </ul>
            {IS_TOSS && recent.some(entry => entry.aiTitle || entry.aiEmotion) && (
              <p className="mt-3 text-caption-2 text-sub">제목과 감정 이모지는 AI가 만들었어요</p>
            )}
            {!data.entries.length && <p className="text-sub">첫 일기를 쓰면 여기에 보여요.</p>}
          </section>

          <section className={card}>
            <div className="flex items-center gap-2">
              <h2 className="text-title-3 font-semibold">이번 주 감정</h2>
              {!IS_TOSS && badge}
            </div>
            <ol className="mt-4 grid grid-cols-7 gap-1">
              {weekdays.map((label, index) => {
                const day = monday + index;
                const entry = byDay.get(day);
                return (
                  <li key={label} aria-current={day === today ? "date" : undefined} className="flex flex-col items-center gap-2">
                    <span className={day === today ? "text-caption-2 font-semibold text-primary underline underline-offset-4" : "text-caption-2 text-sub"}>{label}</span>
                    {entry ? <EmotionSelector emotion={entry.emotion} /> : (
                      <span className="grid aspect-square w-full max-w-10 place-items-center">
                        <span className="h-2 w-2 rounded-full bg-line" />
                        <span className="sr-only">기록 없음</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
            {IS_TOSS && weekdays.some((_, index) => byDay.get(monday + index)?.aiEmotion) && (
              <p className="mt-3 text-caption-2 text-sub">감정은 AI가 분석했어요</p>
            )}
          </section>

          <section className={card}>
            <h2 className="text-title-3 font-semibold">연속 기록</h2>
            <div className="mt-3 flex items-baseline justify-between tabular-nums">
              <p className="text-display font-bold tabular-nums text-primary">{streak}일</p>
              <p className="text-body-3 tabular-nums text-sub">전체 일기 {data.total}편</p>
            </div>
          </section>
        </Grid>
      )}
    </div>
  );
}
