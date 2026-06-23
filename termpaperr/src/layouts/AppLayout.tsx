import { Outlet, useMatches } from "react-router-dom";
import AuthModal from "../components/AuthModal";
import MobileNav from "../components/MobileNav";
import Sidebar from "../components/Sidebar";
import UserBar from "../components/UserBar";
import { AuthUiProvider, useAuthUi } from "../context/AuthUiContext";
import { useAuth } from "../context/AuthContext";
import { useBooksQuery } from "../query/hooks/useBooks";

interface RouteHandle {
  title?: string;
}

function AuthModalGate() {
  const { authOpen, authMode, closeAuth, cancelAuth } = useAuthUi();

  if (!authOpen) return null;

  return (
    <AuthModal
      initialMode={authMode}
      onClose={cancelAuth}
      onSuccess={closeAuth}
    />
  );
}

function AppLayoutShell() {
  const { user, isAuthenticated, logout } = useAuth();
  useBooksQuery();
  const matches = useMatches();
  const title =
    [...matches]
      .reverse()
      .map((m) => (m.handle as RouteHandle | undefined)?.title)
      .find(Boolean) ?? "Книжкові клуби";

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <div className="container">
          <div className="topbar">
            <h1 className="topbar-title">{title}</h1>
            {isAuthenticated && <UserBar user={user} onLogout={logout} />}
          </div>

          <Outlet />
        </div>
      </div>

      <MobileNav />
      <AuthModalGate />
    </div>
  );
}

export default function AppLayout() {
  return (
    <AuthUiProvider>
      <AppLayoutShell />
    </AuthUiProvider>
  );
}
