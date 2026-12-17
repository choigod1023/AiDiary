import { IS_TOSS } from "../config/target";
import React from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { diaryRepo } from "../utils/diaryRepo";
import DiaryDetail from "../components/DiaryDetail";
import { DiaryEntry } from "../types/diary";


const DetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { search } = useLocation();
  const queryClient = useQueryClient();
  const token = IS_TOSS ? null : new URLSearchParams(search).get("token");
  const isOwnerView = !token;
  // React Query를 사용한 일기 조회
  const {
    data: entry,
    isLoading,
    error,
  } = useQuery<DiaryEntry>({
    queryKey: ["diary", id, token],
    queryFn: () => diaryRepo.getById(id!, token || undefined),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5분
  });

  // 일기 삭제 mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => diaryRepo.remove(id),
    onSuccess: () => {
      if (IS_TOSS) queryClient.removeQueries({ queryKey: ["diary", id] });
      alert("일기를 삭제했어요.");
      queryClient.invalidateQueries({ queryKey: ["diary-list"] });
      queryClient.invalidateQueries({ queryKey: ["emotion-stats"] });
      navigate("/list");
    },
    onError: (error: Error) => {
      console.error("일기 삭제 중 오류 발생:", error);
      alert("일기를 삭제하지 못했어요.");
    },
  });

  // AI 피드백 요청 mutation
  const feedbackMutation = useMutation({
    mutationFn: (data: { id: string; entry: string; emotion: string }) =>
      diaryRepo.requestFeedback(data.id, {
        entry: data.entry,
        emotion: data.emotion,
      }),
    onSuccess: (data) => {
      // 캐시 업데이트
      queryClient.setQueryData(["diary", id, token], (old: DiaryEntry | undefined) => {
        if (old) {
          return { ...old, aiFeedback: data.feedback, safety: data.safety };
        }
        return old;
      });
    },
    onError: (error: Error) => {
      console.error("AI 피드백 요청 중 오류 발생:", error);
      alert("AI의 한마디를 불러오지 못했어요.");
    },
  });

  // 일기 수정 mutation
  const updateMutation = useMutation({
    mutationFn: (p: {
      id: string;
      title?: string;
      entry: string;
      useAITitle?: boolean;
      visibility?: "private" | "shared";
    }) =>
      diaryRepo.update(p.id, {
        title: p.title,
        entry: p.entry,
        useAITitle: p.useAITitle,
        visibility: p.visibility,
      }),
    onSuccess: () => {
      alert("일기를 수정했어요.");
      queryClient.invalidateQueries({ queryKey: ["diary", id] });
      queryClient.invalidateQueries({ queryKey: ["diary-list"] });
      queryClient.invalidateQueries({ queryKey: ["emotion-stats"] });
      navigate(`/detail/${id}`);
    },
    onError: () => alert("수정 내용을 저장하지 못했어요."),
  });

  const handleDelete = async () => {
    if (!entry || !id) return;

    if (
      !window.confirm(
        "일기를 삭제할까요? 삭제하면 되돌릴 수 없어요."
      )
    ) {
      return;
    }

    deleteMutation.mutate(id);
  };

  const handleAIFeedback = async () => {
    if (!entry || !id) return;

    feedbackMutation.mutate({
      id,
      entry: entry.entry,
      emotion: entry.emotion,
    });
  };

  if (isLoading || error || !entry) {
    const denied = error && (
      error.message.includes("Access denied") ||
      error.message.includes("권한이 없습니다") ||
      (error as { response?: { status?: number } }).response?.status === 403
    );
    return (
      <p role={error ? "alert" : "status"} className="animate-in mx-auto my-8 w-full max-w-2xl rounded-card bg-surface p-6 text-ink shadow-soft">
        {isLoading ? "일기를 불러오고 있어요."
          : denied ? "일기를 볼 권한이 없어요. 공유 링크를 확인해 주세요."
          : error ? "일기를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
          : "일기를 찾을 수 없어요."}
      </p>
    );
  }

  return (
    <DiaryDetail
      key={entry.id}
      entry={{
        ...entry,
        visibility: entry.visibility ?? "private",
        shareToken: entry.shareToken || token || undefined,
        userId: entry.userId || "익명",
      }}
      handleDelete={handleDelete}
      aiLoading={feedbackMutation.isPending}
      onAIFeedbackRequest={handleAIFeedback}
      isOwner={isOwnerView}
      isSaving={updateMutation.isPending}
      onEdit={(edited) => updateMutation.mutate({
        id: String(entry.id),
        title: !IS_TOSS && edited.useAITitle ? undefined : edited.title,
        entry: edited.entry,
        useAITitle: edited.useAITitle,
        visibility: edited.visibility,
      })}
    />
  );
};

export default DetailPage;
