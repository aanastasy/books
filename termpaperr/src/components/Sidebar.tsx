import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAuthUi } from "../context/AuthUiContext";
import { ROUTES } from "../routes/paths";
import { getInitials } from "../utils/userDisplay";

function navClassName({ isActive }: { isActive: boolean }): string {
  return `nav-item${isActive ? " active" : ""}`;
}

export default function Sidebar() {
  const { user, isAuthenticated, isAdmin, initializing, logout } = useAuth();
  const { openLogin, openRegister } = useAuthUi();

  return (
    <aside className="sidebar">
      <Link
        to={isAdmin ? ROUTES.ADMIN : ROUTES.HOME}
        className="sidebar-logo"
      >
        <div className="sidebar-logo-mark">📚 Книжкові клуби</div>
        <div className="sidebar-logo-sub">Book Clubs</div>
      </Link>

      {!isAdmin && (
        <>
          <NavLink to={ROUTES.HOME} className={navClassName} end>
            <span>📖</span> Каталог
          </NavLink>

          {isAuthenticated ? (
            <NavLink to={ROUTES.MY_REGISTRATIONS} className={navClassName}>
              <span>🔖</span> Мої записи
            </NavLink>
          ) : (
            <button
              type="button"
              className="nav-item"
              onClick={openLogin}
            >
              <span>🔖</span> Мої записи
            </button>
          )}
        </>
      )}

      {isAdmin && (
        <NavLink to={ROUTES.ADMIN} className={navClassName}>
          <span>⚙️</span> Адмін
        </NavLink>
      )}

      {!initializing &&
        (isAuthenticated ? (
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {getInitials(user?.name, user?.email)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                className="sidebar-user-name"
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user?.name || user?.email}
              </div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
            <button
              type="button"
              className="sidebar-logout"
              onClick={logout}
              title="Вийти"
            >
              ↩
            </button>
          </div>
        ) : (
          <div
            className="sidebar-user"
            style={{ flexDirection: "column", gap: 6, alignItems: "stretch" }}
          >
            <button
              type="button"
              className="auth-button"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={openLogin}
            >
              Увійти
            </button>
            <button
              type="button"
              className="auth-button auth-button--secondary"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={openRegister}
            >
              Реєстрація
            </button>
          </div>
        ))}
    </aside>
  );
}
