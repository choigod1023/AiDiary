import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getUserDisplayName } from "../utils/userUtils";
import { useQueryClient } from "@tanstack/react-query";
import LoginModal from "./LoginModal";

const Header: React.FC = () => {
  const { authState, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showLoginModal, setShowLoginModal] = React.useState(false);

  const handleLogout = async () => {
    queryClient.clear();
    await logout();
    navigate("/");
  };

  // 인증 상태와 쿠키 정보를 모두 확인하여 사용자 이름 결정
  const displayName = getUserDisplayName(authState);

  return (
    <>
      <header className="sticky top-0 z-30 safe-top backdrop-blur-md bg-[color-mix(in_srgb,var(--bg)_80%,transparent)]">
        <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-mobile">
          <Link to="/" className="pressable flex min-h-11 min-w-0 items-center text-title-3 font-semibold">
            Mood Journal
          </Link>
          {authState.isAuthenticated ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2 text-caption-1">
              <span className="truncate text-sub">{displayName}님</span>
              <button
                onClick={handleLogout}
                className="pressable touch-target shrink-0 text-caption-1 font-medium hover:text-primary"
              >
                로그아웃
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="pressable touch-target text-caption-1 font-semibold text-primary"
            >
              로그인
            </button>
          )}
        </div>
      </header>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </>
  );
};

export default Header;
