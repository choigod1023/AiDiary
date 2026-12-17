import { IS_TOSS } from "../config/target";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import AIConsent from "../components/AIConsent";
import { diaryRepo, consentKey } from "../utils/diaryRepo";
import { getUserDisplayName } from "../utils/userUtils";
import DiaryEditor from "../components/DiaryEditor";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";

const WritePage: React.FC = () => {
  const client = useQueryClient();
  const [ask, setAsk] = useState(() => IS_TOSS && localStorage.getItem(consentKey) === null);
  const [editData, setEditData] = useState<{
    title: string;
    entry: string;
    useAITitle: boolean;
    visibility?: "private" | "shared";
  }>({ title: "", entry: "", useAITitle: false, visibility: "private" });

  // 현재 날짜와 시간을 실시간으로 업데이트
  const [currentDateTime, setCurrentDateTime] = useState(() => {
    const now = new Date();
    return now.toLocaleString("ko-KR", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  });

  const navigate = useNavigate();
  const { authState } = useAuth();

  // 1분마다 날짜/시간 업데이트
  React.useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentDateTime(
        now.toLocaleString("ko-KR", {
          timeZone: "Asia/Seoul",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    }, 60000); // 1분마다 업데이트

    return () => clearInterval(interval);
  }, []);

  // 일기 저장 mutation
  const saveMutation = useMutation({
    mutationFn: (payload: {
      entry: string;
      visibility?: "private" | "shared";
      title?: string;
      useAITitle?: boolean;
      authorName?: string;
    }) => diaryRepo.create(payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["diary-list"] });
      client.invalidateQueries({ queryKey: ["emotion-stats"] });
      setEditData({
        title: "",
        entry: "",
        useAITitle: false,
        visibility: "private",
      });
      alert("일기를 저장했어요.");
      navigate("/list");
    },
    onError: (error: Error) => {
      console.error("Error saving diary entry:", error);
      alert("일기를 저장하지 못했어요. 다시 시도해 주세요.");
    },
  });

  // 인증 로딩 중이거나 인증되지 않은 경우
  if (authState.isLoading) {
    return (
      <div className="p-8 text-sub">
        <LoadingSpinner size="lg" text="로그인 상태를 확인하고 있어요" />
      </div>
    );
  }

  // 인증되지 않은 경우 로그인 페이지로 리다이렉트
  if (!authState.isAuthenticated) {
    navigate("/login?from=/write");
    return null;
  }

  const handleSave = async () => {
    if (!editData.entry.trim()) {
      alert("일기 내용을 입력해 주세요.");
      return;
    }

    const payload: {
      entry: string;
      visibility?: "private" | "shared";
      title?: string;
      useAITitle?: boolean;
      authorName?: string;
    } = {
      entry: editData.entry,
      visibility: editData.visibility,
      useAITitle: editData.useAITitle,
      authorName: getUserDisplayName(authState),
    };

    if (IS_TOSS || !editData.useAITitle) {
      payload.title = editData.title;
    }

    saveMutation.mutate(payload);
  };

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-24 sm:pt-8 md:pb-28">
      <h1 className="sr-only text-title-2 font-bold">일기 작성</h1>
      {ask && <AIConsent onChange={() => setAsk(false)} />}
      <DiaryEditor
        entry={{
          id: "new",
          title: editData.title,
          date: currentDateTime,
          emotion: "", // 오늘의 기분 숨김
          entry: editData.entry,
          visibility: editData.visibility ?? "private",
          userId: getUserDisplayName(authState), // 공통 함수 사용
        }}
        editData={editData}
        onEditDataChange={setEditData}
        onSave={handleSave}
        isSaving={saveMutation.isPending}
      />
    </div>
  );
};

export default WritePage;
