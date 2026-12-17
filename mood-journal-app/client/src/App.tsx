import { IS_TOSS } from "./config/target";
import SettingsPage from "./pages/SettingsPage";
import React from "react";
import { BrowserRouter as Router, Route, Routes, useMatch } from "react-router-dom";
import HomePage from "./pages/HomePage";
import Header from "./components/Header";
import WritePage from "./pages/WritePage";
import ListPage from "./pages/ListPage";
import DetailPage from "./pages/DetailPage";
import StatsPage from "./pages/StatsPage";
import BottomTabBar from "./components/BottomTabBar";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import LoginCallback from "./pages/LoginCallback";
import LoadingSpinner from "./components/LoadingSpinner";

const AppContent: React.FC = () => {
  const isLogin = useMatch("/login/*");
  const { authState } = useAuth();

  if (authState.isLoading) {
    return (
      <div className="flex justify-center items-center w-full h-screen bg-bg">
        <LoadingSpinner size="lg" color="secondary" text="불러오고 있어요" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen-mobile w-full flex-col bg-bg text-ink">
      {!IS_TOSS && <Header />}
      <main className={`flex flex-1 flex-col items-center justify-center sm:px-mobile ${isLogin ? "" : IS_TOSS ? "pb-[var(--tab-space)]" : "pb-[var(--tab-space)] md:pb-0"}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {IS_TOSS ? <Route path="/settings" element={<SettingsPage />} /> : (
            <>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/login/callback" element={<LoginCallback />} />
            </>
          )}
          <Route
            path="/write"
            element={
              <ProtectedRoute>
                <WritePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/list"
            element={
              <ProtectedRoute>
                <ListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/detail/:id"
            element={
              <ProtectedRoute>
                <DetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/stats"
            element={
              <ProtectedRoute>
                <StatsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      {!isLogin && <BottomTabBar />}
    </div>
  );
};

const App: React.FC = () => (
  <AuthProvider>
    <Router>
      <AppContent />
    </Router>
  </AuthProvider>
);

export default App;
