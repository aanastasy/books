import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAuthUi } from "../context/AuthUiContext";
import { ROUTES } from "../routes/paths";

function mobileNavClassName({ isActive }: { isActive: boolean }): string {
  return `mobile-nav-item${isActive ? " active" : ""}`;
}

export default function MobileNav() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { openLogin } = useAuthUi();

  return (
    <nav className="mobile-nav">
      {!isAdmin && (
        <>
          <NavLink to={ROUTES.HOME} className={mobileNavClassName} end>
            <span>📖</span>
            Каталог
          </NavLink>

          {isAuthenticated ? (
            <NavLink to={ROUTES.MY_REGISTRATIONS} className={mobileNavClassName}>
              <span>🔖</span>
              Записи
            </NavLink>
          ) : (
            <button type="button" className="mobile-nav-item" onClick={openLogin}>
              <span>🔖</span>
              Записи
            </button>
          )}
        </>
      )}

      {isAdmin && (
        <NavLink to={ROUTES.ADMIN} className={mobileNavClassName}>
          <span>⚙️</span>
          Адмін
        </NavLink>
      )}

      {!isAuthenticated && (
        <button type="button" className="mobile-nav-item" onClick={openLogin}>
          <span>👤</span>
          Увійти
        </button>
      )}
    </nav>
  );
}
