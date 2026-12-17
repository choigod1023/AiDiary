import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.tsx";
import "./index.css";
import { IS_TOSS } from "./config/target";

const theme = IS_TOSS ? "light" : localStorage.getItem("theme") ?? "light";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  const dark = theme === "dark" || (theme === "system" && systemDark.matches);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  const background = getComputedStyle(root).getPropertyValue("--bg").trim();
  for (const id of ["theme-color-meta", "msapplication-tile-color"]) {
    document.getElementById(id)?.setAttribute("content", background);
  }
  document.getElementById("apple-status-bar-style")
    ?.setAttribute("content", dark ? "black-translucent" : "default");
}

applyTheme();
if (theme === "system") systemDark.addEventListener("change", applyTheme);

// React Query 클라이언트 생성
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5분
      gcTime: 10 * 60 * 1000, // 10분 (이전 cacheTime)
      retry: 2,
      refetchOnWindowFocus: false,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: 1,
    },
  },
});

// 간단한 업데이트 알림 컴포넌트 (서비스 워커 없이)
const UpdateNotification: React.FC = () => {
  const [showUpdate, setShowUpdate] = React.useState(false);

  React.useEffect(() => {
    // 페이지 로드 시간을 체크하여 업데이트 여부 판단
    const lastLoadTime = localStorage.getItem("lastLoadTime");
    const currentTime = Date.now();

    if (lastLoadTime) {
      const timeDiff = currentTime - parseInt(lastLoadTime);
      // 1시간 이상 지났으면 업데이트 알림 표시
      if (timeDiff > 60 * 60 * 1000) {
        setShowUpdate(true);
      }
    }

    localStorage.setItem("lastLoadTime", currentTime.toString());
  }, []);

  const handleUpdate = () => {
    // 캐시 무효화를 위한 쿼리 파라미터 추가
    const url = new URL(window.location.href);
    url.searchParams.set("v", Date.now().toString());
    window.location.href = url.toString();
  };

  const handleDismiss = () => {
    setShowUpdate(false);
  };

  if (!showUpdate) return null;

  return (
    <div className="fixed right-4 bottom-[var(--tab-space)] md:bottom-4 z-50 p-4 max-w-sm text-ink bg-surface rounded-card shadow-soft">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-title-3 font-semibold">새 버전이 있어요</h3>
          <p className="text-body-3 opacity-90">
            업데이트를 적용하려면 새로고침하세요
          </p>
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={handleUpdate}
            className="px-3 py-1 text-body-2 font-medium text-primary bg-bg rounded-lg"
          >
            새로고침
          </button>
          <button
            onClick={handleDismiss}
            aria-label="닫기" className="touch-target text-sub"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};

// 서비스 워커 관리 유틸리티
const ServiceWorkerManager = {
  // 서비스 워커 등록
  async register() {
    if (!("serviceWorker" in navigator)) {
      console.log("Service Worker not supported");
      return null;
    }

    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("Service Worker registered successfully");
      return registration;
    } catch (error) {
      console.error("Service Worker registration failed:", error);
      return null;
    }
  },

  // 기존 서비스 워커 제거 (문제 해결용)
  async unregister() {
    if (!("serviceWorker" in navigator)) return;

    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.unregister();
        console.log("Service Worker unregistered");
      }
    } catch (error) {
      console.error("Service Worker unregistration failed:", error);
    }
  },

  // 캐시 정리
  async clearCache() {
    if (!("caches" in window)) return;

    try {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map((cacheName) => caches.delete(cacheName))
      );
      console.log("All caches cleared");
    } catch (error) {
      console.error("Cache clearing failed:", error);
    }
  },
};

// 서비스 워커 등록 (안전한 버전)
if (!IS_TOSS && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("Service Worker registered successfully");

        // 업데이트 감지 (자동 새로고침 없이)
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                console.log(
                  "New service worker installed, but not auto-reloading"
                );
                // 자동 새로고침하지 않고 로그만 출력
              }
            });
          }
        });
      })
      .catch((error) => {
        console.error("Service Worker registration failed:", error);
      });
  });
}

// 개발자 도구에서 사용할 수 있는 전역 함수들
if (!IS_TOSS) (window as { swManager?: typeof ServiceWorkerManager }).swManager =
  ServiceWorkerManager;

// 개발자 도구에서 실행할 수 있는 명령어들:
// swManager.unregister() - 서비스 워커 제거
// swManager.clearCache() - 캐시 정리
// swManager.register() - 서비스 워커 재등록

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      {IS_TOSS ? <App /> : (
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID as string}>
          <App />
          <UpdateNotification />
        </GoogleOAuthProvider>
      )}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>
);
