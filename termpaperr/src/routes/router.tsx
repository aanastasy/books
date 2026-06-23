import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import AdminPage from "../pages/AdminPage";
import { HomeRoute } from "./guards/HomeRoute";
import MyRegistrationsPage from "../pages/MyRegistrationsPage";
import { RequireAdmin } from "./guards/RequireAdmin";
import { RequireAuth } from "./guards/RequireAuth";
import { ROUTES } from "./paths";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: ROUTES.HOME,
        element: <HomeRoute />,
        handle: { title: "Каталог книг" },
      },
      {
        path: ROUTES.MY_REGISTRATIONS,
        element: (
          <RequireAuth>
            <MyRegistrationsPage />
          </RequireAuth>
        ),
        handle: { title: "Мої записи" },
      },
      {
        path: ROUTES.ADMIN,
        element: (
          <RequireAdmin>
            <AdminPage />
          </RequireAdmin>
        ),
        handle: { title: "Editing" },
      },
    ],
  },
]);
