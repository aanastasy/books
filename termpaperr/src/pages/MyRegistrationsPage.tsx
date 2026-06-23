import { useNavigate } from "react-router-dom";
import MyRegistrations from "../components/MyRegistrations";
import { useAuthUi } from "../context/AuthUiContext";
import { ROUTES } from "../routes/paths";

export default function MyRegistrationsPage() {
  const navigate = useNavigate();
  const { openLogin } = useAuthUi();

  const handleNeedAuth = () => {
    navigate(ROUTES.HOME);
    openLogin();
  };

  return <MyRegistrations onNeedAuth={handleNeedAuth} />;
}
