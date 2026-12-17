import React from "react";
import DiaryViewer from "./DiaryViewer";
import DiaryEditor from "./DiaryEditor";

interface DiaryDetailProps {
  entry: {
    id: string | number;
    title: string;
    date: string;
    emotion: string;
    entry: string;
    visibility: "private" | "shared";
    shareToken?: string;
    userId: string;
    aiFeedback?: string;
    useAITitle?: boolean;
    authorName?: string;
  };
  handleDelete: () => void;
  aiLoading: boolean;
  onAIFeedbackRequest: () => void;
  isOwner?: boolean;
  isSaving?: boolean;
  onEdit?: (entry: {
    id: string | number;
    title: string;
    date: string;
    emotion: string;
    entry: string;
    visibility: "private" | "shared";
    shareToken?: string;
    userId: string;
    aiFeedback?: string;
    useAITitle?: boolean;
  }) => void;
}

const DiaryDetail: React.FC<DiaryDetailProps> = ({
  entry,
  handleDelete,
  aiLoading,
  onAIFeedbackRequest,
  isOwner = true,
  isSaving = false,
  onEdit,
}) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editData, setEditData] = React.useState({
    title: entry.title,
    entry: entry.entry,
    useAITitle: false,
  });

  const handleSave = () => {
    if (onEdit) {
      onEdit({
        ...entry,
        ...editData,
        useAITitle: editData.useAITitle,
      });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      title: entry.title,
      entry: entry.entry,
      useAITitle: false,
    });
    setIsEditing(false);
  };

  const copyLink = async () => {
    const url = new URL(`/detail/${entry.id}`, window.location.origin);
    url.searchParams.set("token", entry.shareToken!);
    try {
      await navigator.clipboard.writeText(url.href);
      alert("공유 링크를 복사했어요.");
    } catch {
      window.prompt("아래 링크를 복사해 주세요.", url.href);
    }
  };

  const action = "pressable min-h-11 rounded-xl border border-line bg-surface px-3 font-medium hover:text-primary disabled:opacity-50";
  return (
    <div className="animate-in mx-auto w-full min-w-0 max-w-2xl space-y-4 px-4 py-4 text-ink sm:space-y-6 sm:py-8">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-auto text-sub">{entry.visibility === "shared" ? "링크 공개" : "비공개"}</span>
        {entry.visibility === "shared" && entry.shareToken && (
          <button className={action} onClick={copyLink}>링크 복사</button>
        )}
        {isOwner && !isEditing && (
          <button className={action} disabled={isSaving} onClick={() => {
            setEditData({ title: entry.title, entry: entry.entry, useAITitle: false });
            setIsEditing(true);
          }}>
            수정 및 공유 설정
          </button>
        )}
        {isOwner && <button className={action} disabled={isSaving} onClick={handleDelete}>삭제</button>}
      </div>
      {isOwner && isEditing ? (
        <DiaryEditor
          entry={entry}
          editData={editData}
          onEditDataChange={setEditData}
          onSave={handleSave}
          onCancel={handleCancel}
          isSaving={isSaving}
        />
      ) : (
        <DiaryViewer
          entry={entry}
          aiLoading={aiLoading}
          onAIFeedbackRequest={onAIFeedbackRequest}
          isOwner={isOwner}
        />
      )}
      <p className="break-all text-right text-sm text-sub">ID: {entry.id}</p>
    </div>
  );
};

export default DiaryDetail;
