import { IS_TOSS } from "../config/target";
import type { DiaryEntry } from "../types/diary";
import { canUseAI } from "../utils/diaryRepo";
import React from "react";
import EmotionSelector from "./EmotionSelector";

interface DiaryEditorProps {
  entry: DiaryEntry & { visibility: "private" | "shared"; userId: string };
  editData: {
    title: string;
    entry: string;
    useAITitle: boolean;
    visibility?: "private" | "shared";
  };
  onEditDataChange: (data: {
    title: string;
    entry: string;
    useAITitle: boolean;
    visibility?: "private" | "shared";
  }) => void;
  onSave: () => void;
  onCancel?: () => void;
  isSaving?: boolean;
}

const DiaryEditor: React.FC<DiaryEditorProps> = ({
  entry,
  editData,
  onEditDataChange,
  onSave,
  onCancel,
  isSaving = false,
}) => {
  const isNew = entry.id === "new";
  const shared = (editData.visibility ?? entry.visibility) === "shared";

  return (
    <>
      <div className={`rounded-card bg-surface p-5 text-ink sm:p-8 ${isNew ? "animate-in shadow-soft" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-body-3 text-sub">
          <span className="tabular-nums">{entry.date}</span>
          {!IS_TOSS && <span className="truncate">{entry.authorName || entry.userId}</span>}
          {!isNew && entry.emotion && (
            <span className="flex items-center gap-2">
              {(!IS_TOSS || entry.aiEmotion) && <span className="rounded-md bg-bg px-2 py-1 text-caption-3">AI</span>}
              <span className="w-10"><EmotionSelector emotion={entry.emotion} /></span>
            </span>
          )}
        </div>
        {entry.aiTitle && !editData.useAITitle && editData.title === entry.title && (
          <span className="rounded-md bg-bg px-2 py-1 text-caption-3">AI</span>
        )}
        <input
          aria-label="일기 제목"
          value={editData.useAITitle ? "" : editData.title}
          onChange={(e) => onEditDataChange({ ...editData, title: e.target.value })}
          disabled={editData.useAITitle}
          className="mt-4 w-full border-b border-line bg-surface py-3 text-title-2 font-bold placeholder:text-sub"
          placeholder={editData.useAITitle ? "AI가 제목을 지어 줄게요" : "제목을 적어 주세요"}
        />
        <textarea
          aria-label="일기 내용"
          value={editData.entry}
          onChange={(e) => onEditDataChange({ ...editData, entry: e.target.value })}
          rows={10}
          className="mt-5 block min-h-[32dvh] w-full resize-y bg-surface text-reading placeholder:text-sub"
          placeholder="오늘 있었던 일을 편하게 적어 보세요"
        />
        <p className="mt-2 text-right text-caption-2 tabular-nums text-sub">
          {Array.from(editData.entry).length.toLocaleString("ko-KR")}자
        </p>
        <div className="mt-4 space-y-2 border-t border-line pt-4">
          {canUseAI() ? <>
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-medium">
              AI가 제목 지어 주기
              <input
                type="checkbox"
                role="switch"
                className="peer sr-only"
                checked={editData.useAITitle}
                onChange={(e) => onEditDataChange({ ...editData, useAITitle: e.target.checked })}
              />
              <span aria-hidden="true" className="flex h-7 w-12 shrink-0 items-center rounded-full bg-sub p-1 peer-checked:justify-end peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2">
                <span className="h-5 w-5 rounded-full bg-surface" />
              </span>
            </label>
            <p className="text-body-3 text-sub">
              {editData.useAITitle ? "저장하면 AI가 제목과 감정 이모지를 만들어요" : "저장하면 AI가 감정 이모지를 만들어요"}
            </p>
          </> : <p className="text-sub">AI 없이 기기에 저장해요. 설정에서 AI 사용에 동의할 수 있어요.</p>}
          {!IS_TOSS && <div className="flex items-center justify-between gap-3 pt-2">
            <span className="font-medium">공개 범위</span>
            <button
              type="button"
              aria-pressed={shared}
              aria-label="일기 공개"
              onClick={() => onEditDataChange({ ...editData, visibility: shared ? "private" : "shared" })}
              className={`pressable min-h-11 rounded-xl px-4 text-caption-1 font-medium ${shared ? "bg-mood-calm text-primary" : "bg-bg text-ink"}`}
            >
              {shared ? "공개" : "비공개"}
            </button>
          </div>}
        </div>
      </div>

      <div className={isNew
        ? "fixed inset-x-0 bottom-[var(--tab-space)] z-20 mx-auto w-full max-w-3xl px-4 sm:px-8" + (IS_TOSS ? "" : " md:bottom-6")
        : "mt-4 flex gap-3"}>
        {onCancel && (
          <button type="button" onClick={onCancel} className="pressable rounded-2xl bg-surface px-6 text-ink">
            취소
          </button>
        )}
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving || !editData.entry.trim()}
          className="pressable min-h-14 w-full rounded-2xl bg-primary text-body-2 font-semibold text-surface shadow-soft enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:bg-mood-neutral disabled:text-sub"
        >
          {isSaving ? "저장하고 있어요" : "저장하기"}
        </button>
      </div>
    </>
  );
};

export default DiaryEditor;
