import type { DiaryEntry } from "../types/diary";
import { IS_TOSS } from "../config/target";
import EmotionSelector from "./EmotionSelector";
import { dayKey, formatMonthDay, parseDiaryDate } from "../utils/date";
import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { diaryRepo, canUseAI } from "../utils/diaryRepo";

interface DiaryViewerProps {
  entry: DiaryEntry & { visibility: "private" | "shared"; userId: string };
  aiLoading: boolean;
  onAIFeedbackRequest: () => void;
  isOwner?: boolean;
  actions?: React.ReactNode;
}

const card = "rounded-card bg-surface p-5 shadow-soft sm:p-6";
const input = "min-h-11 min-w-0 rounded-xl border border-line bg-bg px-3 text-ink placeholder:text-sub focus:ring-2 focus:ring-primary";
const button = "pressable min-h-11 shrink-0 rounded-xl bg-primary px-4 font-medium text-surface hover:opacity-90 disabled:opacity-50";
const badge = <span className="rounded-md bg-bg px-2 py-1 text-caption-3 font-medium text-sub">AI</span>;

function timestamp(value: string) {
  const date = parseDiaryDate(value);
  if (!date) return "날짜 미상";
  const time = date.toLocaleTimeString("ko-KR", {
    timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  return `${dayKey(date).slice(0, 4)}년 ${formatMonthDay(date)} · ${time}`;
}

const ServerComments: React.FC<{ entryId: string; shareToken?: string }> = ({
  entryId,
  shareToken,
}) => {
  const queryClient = useQueryClient();
  const [text, setText] = React.useState("");
  const [authorName, setAuthorName] = React.useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["comments", entryId, shareToken],
    queryFn: () => diaryRepo.getComments(entryId, shareToken!),
    enabled: !!shareToken,
  });

  const mutation = useMutation({
    mutationFn: (newComment: { content: string; authorName?: string }) =>
      diaryRepo.addComment(entryId, shareToken!, newComment),
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({
        queryKey: ["comments", entryId, shareToken],
      });
    },
  });

  if (!shareToken) return null;

  return (
    <section className={card}>
      <h2 className="mb-4 text-title-3 font-semibold">댓글</h2>
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim() || mutation.isPending) return;
        mutation.mutate({ content: text.trim(), authorName: authorName.trim() || undefined });
      }}>
        <input
          aria-label="닉네임 (선택)"
          placeholder="닉네임 (선택)"
          className={`${input} sm:w-36`}
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
        />
        <input
          aria-label="댓글"
          placeholder="댓글을 남겨 주세요"
          className={`${input} flex-1`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={mutation.isPending}
        />
        <button className={button} disabled={!text.trim() || mutation.isPending}>
          {mutation.isPending ? "등록하고 있어요" : "등록"}
        </button>
      </form>
      {mutation.isError && <p role="alert" className="mt-3 text-sub">댓글을 등록하지 못했어요.</p>}
      {isLoading || isError || !data?.comments.length ? (
        <p role="status" className="mt-4 text-body-3 text-sub">
          {isLoading ? "댓글을 불러오고 있어요." : isError ? "댓글을 불러오지 못했어요." : "첫 댓글을 남겨 보세요."}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line [overflow-wrap:anywhere]">
          {data.comments.map((comment) => (
            <li key={comment.id} className="py-3">
              <p className="text-caption-2 tabular-nums text-sub">{comment.authorName} {timestamp(comment.createdAt)}</p>
              <p className="mt-1">{comment.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default function DiaryViewer({
  entry, aiLoading, onAIFeedbackRequest, isOwner, actions,
}: DiaryViewerProps) {
  return (
    <>
      <article className="overflow-hidden rounded-card bg-surface shadow-soft [overflow-wrap:anywhere]">
        <header className="relative isolate px-5 pt-8 text-center sm:px-6">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-16 -z-10 blur-3xl [&>span]:h-44 [&>span]:max-w-none [&>span]:text-transparent">
            <EmotionSelector emotion={entry.emotion} />
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="[&>span]:max-w-none [&>span>span:first-child]:hidden [&>span>span:last-child]:text-display">
              <EmotionSelector emotion={entry.emotion} />
            </div>
            {!IS_TOSS && entry.emotion && badge}
          </div>
          <h1 className="mt-4 text-title-2 font-bold text-balance">{entry.title || "제목 없음"} {!IS_TOSS && entry.aiTitle && badge}</h1>
          <p className="mt-2 text-caption-1 tabular-nums text-sub">{entry.authorName || entry.userId} · {timestamp(entry.date)}</p>
          {IS_TOSS && (entry.aiTitle || entry.aiEmotion) && (
            <p className="mt-1 text-caption-2 text-sub">
              {entry.aiTitle && entry.aiEmotion ? "제목과 감정은 AI가 만들었어요" : entry.aiTitle ? "제목은 AI가 만들었어요" : "감정은 AI가 분석했어요"}
            </p>
          )}
        </header>
        <p className="whitespace-pre-wrap p-5 text-reading sm:p-6">{entry.entry}</p>
      </article>
      {actions}
      {entry.safety && entry.aiFeedback ? (
        <section className={card + " border border-line"} role="status">
          <h2 className="text-body-2 font-semibold text-primary">도움이 필요하면</h2>
          <p className="mt-4 whitespace-pre-wrap text-feedback">{entry.aiFeedback}</p>
        </section>
      ) : ((isOwner && canUseAI()) || entry.aiFeedback) && (
        <section className={card}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-body-2 font-semibold">AI의 한마디</h2>
            {badge}
            {isOwner && !entry.aiFeedback && (
              <button className={`${button} ml-auto`} disabled={aiLoading} onClick={onAIFeedbackRequest}>
                {aiLoading ? "생성하고 있어요" : "한마디 듣기"}
              </button>
            )}
          </div>
          <div aria-live="polite" className="whitespace-pre-wrap text-feedback">
            {entry.aiFeedback && <p className="mt-4">{entry.aiFeedback}</p>}
          </div>
        </section>
      )}
      {!IS_TOSS && entry.visibility === "shared" && (
        <ServerComments entryId={String(entry.id)} shareToken={entry.shareToken} />
      )}
    </>
  );
}
