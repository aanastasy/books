import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROUTES } from "../routes/paths";
import { isApiError } from "../types/api";
import { AUTH_MODES, type AuthMode } from "../types/app";
import {
  loginSchema,
  registerSchema,
  resendEmailSchema,
  type AuthFormSchema,
} from "../schemas/auth.schema";
import { isAdminRole } from "../utils/roles";
import type { User } from "../types/user";

interface AuthModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  initialMode?: AuthMode;
}

const emptyAuthForm: AuthFormSchema = {
  name: "",
  email: "",
  password: "",
};

function AuthModal({
  onClose,
  onSuccess,
  initialMode = AUTH_MODES.LOGIN,
}: AuthModalProps) {
  const navigate = useNavigate();
  const { login, register: registerUser, resendVerification } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [apiError, setApiError] = useState("");
  const [info, setInfo] = useState("");
  const [showResend, setShowResend] = useState(false);
  const [resendSubmitting, setResendSubmitting] = useState(false);

  const resolver = useMemo(
    () =>
      zodResolver(
        mode === AUTH_MODES.LOGIN ? loginSchema : registerSchema,
      ) as unknown as Resolver<AuthFormSchema>,
    [mode],
  );

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormSchema>({
    resolver,
    defaultValues: emptyAuthForm,
  });

  const resetMessages = () => {
    setApiError("");
    setInfo("");
    setShowResend(false);
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    reset(emptyAuthForm);
    resetMessages();
  };

  const handleResend = async () => {
    resetMessages();
    const parsed = resendEmailSchema.safeParse({ email: getValues("email") });
    if (!parsed.success) {
      setApiError(parsed.error.issues[0]?.message ?? "Некоректний email");
      return;
    }

    setResendSubmitting(true);
    try {
      await resendVerification(parsed.data.email);
      setInfo(
        "Якщо акаунт існує і email ще не підтверджено, ми надіслали новий лист.",
      );
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Не вдалося надіслати лист",
      );
    } finally {
      setResendSubmitting(false);
    }
  };

  const onSubmit = handleSubmit(async (data) => {
    resetMessages();
    try {
      let user: User;
      if (mode === AUTH_MODES.REGISTER) {
        const parsed = registerSchema.parse(data);
        user = await registerUser(parsed.name, parsed.email, parsed.password);
      } else {
        const parsed = loginSchema.parse(data);
        user = await login(parsed.email, parsed.password);
      }

      onSuccess?.();
      onClose();

      if (isAdminRole(user.role)) {
        navigate(ROUTES.ADMIN, { replace: true });
      }
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Помилка автентифікації",
      );
      if (isApiError(err) && err.status === 403) {
        setShowResend(true);
      }
    }
  });

  const submitting = isSubmitting || resendSubmitting;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content auth-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✖
        </button>

        <h2>{mode === AUTH_MODES.LOGIN ? "Вхід" : "Реєстрація"}</h2>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === AUTH_MODES.LOGIN ? "auth-tab active" : "auth-tab"}
            onClick={() => switchMode(AUTH_MODES.LOGIN)}
          >
            Увійти
          </button>
          <button
            type="button"
            className={
              mode === AUTH_MODES.REGISTER ? "auth-tab active" : "auth-tab"
            }
            onClick={() => switchMode(AUTH_MODES.REGISTER)}
          >
            Зареєструватися
          </button>
        </div>

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          {mode === AUTH_MODES.REGISTER && (
            <>
              <input
                type="text"
                placeholder="Ім'я"
                autoComplete="name"
                {...register("name")}
              />
              {errors.name && (
                <p className="error-text">{errors.name.message}</p>
              )}
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            autoComplete="email"
            {...register("email")}
          />
          {errors.email && <p className="error-text">{errors.email.message}</p>}

          <input
            type="password"
            placeholder="Пароль (мін. 8 символів)"
            autoComplete={
              mode === AUTH_MODES.LOGIN ? "current-password" : "new-password"
            }
            {...register("password")}
          />
          {errors.password && (
            <p className="error-text">{errors.password.message}</p>
          )}

          {apiError && <p className="error-text">{apiError}</p>}
          {info && <p className="info-text">{info}</p>}

          {showResend && (
            <button
              type="button"
              className="link-button"
              onClick={handleResend}
              disabled={submitting}
            >
              Надіслати лист підтвердження ще раз
            </button>
          )}

          <button type="submit" className="join-button" disabled={submitting}>
            {isSubmitting
              ? "Зачекайте…"
              : mode === AUTH_MODES.LOGIN
                ? "Увійти"
                : "Зареєструватися"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
export { AUTH_MODES };
