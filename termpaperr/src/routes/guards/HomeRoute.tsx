import { Navigate } from "react-router-dom";
import CatalogPage from "../../pages/CatalogPage";
import { useAuth } from "../../context/AuthContext";
import { ROUTES } from "../paths";

export function HomeRoute() {
  const { isAdmin, initializing } = useAuth();

  if (initializing) {
    return <p className="status-message">Завантаження…</p>;
  }

  if (isAdmin) {
    return <Navigate to={ROUTES.ADMIN} replace />;
  }

  return <CatalogPage />;
}
