import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AUTH_MODES, type AuthMode } from "../types/app";
import type { Book } from "../types/book";

export interface AuthUiContextValue {
  authOpen: boolean;
  authMode: AuthMode;
  pendingRegistrationBook: Book | null;
  openAuth: (mode?: AuthMode) => void;
  openLogin: () => void;
  openRegister: () => void;
  closeAuth: () => void;
  cancelAuth: () => void;
  setPendingRegistrationBook: (book: Book | null) => void;
  clearPendingRegistrationBook: () => void;
}

const AuthUiContext = createContext<AuthUiContextValue | null>(null);

export function AuthUiProvider({ children }: { children: ReactNode }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(AUTH_MODES.LOGIN);
  const [pendingRegistrationBook, setPendingRegistrationBook] =
    useState<Book | null>(null);

  const openAuth = useCallback((mode: AuthMode = AUTH_MODES.LOGIN) => {
    setAuthMode(mode);
    setAuthOpen(true);
  }, []);

  const openLogin = useCallback(() => openAuth(AUTH_MODES.LOGIN), [openAuth]);
  const openRegister = useCallback(
    () => openAuth(AUTH_MODES.REGISTER),
    [openAuth],
  );

  const closeAuth = useCallback(() => {
    setAuthOpen(false);
  }, []);

  const cancelAuth = useCallback(() => {
    setAuthOpen(false);
    setPendingRegistrationBook(null);
  }, []);

  const clearPendingRegistrationBook = useCallback(() => {
    setPendingRegistrationBook(null);
  }, []);

  const value = useMemo(
    () => ({
      authOpen,
      authMode,
      pendingRegistrationBook,
      openAuth,
      openLogin,
      openRegister,
      closeAuth,
      cancelAuth,
      setPendingRegistrationBook,
      clearPendingRegistrationBook,
    }),
    [
      authOpen,
      authMode,
      pendingRegistrationBook,
      openAuth,
      openLogin,
      openRegister,
      closeAuth,
      cancelAuth,
      clearPendingRegistrationBook,
    ],
  );

  return (
    <AuthUiContext.Provider value={value}>{children}</AuthUiContext.Provider>
  );
}

export function useAuthUi(): AuthUiContextValue {
  const context = useContext(AuthUiContext);
  if (!context) {
    throw new Error("useAuthUi must be used within AuthUiProvider");
  }
  return context;
}
