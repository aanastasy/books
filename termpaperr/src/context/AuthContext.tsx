import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as authApi from "../api/auth";
import { setUnauthorizedHandler } from "../api/client";
import { fetchMe } from "../api/me";
import {
  clearTokens,
  hasStoredSession,
  setTokens,
} from "../api/authStorage";
import { queryKeys } from "../query/keys";
import type { User, UserRole } from "../types/user";
import { mapUserFromApi } from "../utils/mapUser";
import {
  isAdminRole,
  isAuthorRole,
  isUserRole,
  ROLES,
} from "../utils/roles";

export interface AuthContextValue {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthor: boolean;
  isUser: boolean;
  roles: typeof ROLES;
  initializing: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  resendVerification: (email: string) => Promise<{ message: string }>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

async function fetchCurrentUser(): Promise<User> {
  return mapUserFromApi(await fetchMe());
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [sessionActive, setSessionActive] = useState(() =>
    hasStoredSession(),
  );

  const meQuery = useQuery({
    queryKey: queryKeys.me(),
    queryFn: fetchCurrentUser,
    enabled: sessionActive,
    retry: false,
  });

  useEffect(() => {
    if (meQuery.isError && sessionActive) {
      clearTokens();
      setSessionActive(false);
      queryClient.removeQueries({ queryKey: queryKeys.me() });
    }
  }, [meQuery.isError, sessionActive, queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearTokens();
      setSessionActive(false);
      queryClient.removeQueries({ queryKey: queryKeys.me() });
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [queryClient]);

  const login = useCallback(
    async (email: string, password: string) => {
      const tokens = await authApi.login(email, password);
      setTokens(tokens);
      setSessionActive(true);
      return queryClient.fetchQuery({
        queryKey: queryKeys.me(),
        queryFn: fetchCurrentUser,
      });
    },
    [queryClient],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const tokens = await authApi.register(name, email, password);
      setTokens(tokens);
      setSessionActive(true);
      return queryClient.fetchQuery({
        queryKey: queryKeys.me(),
        queryFn: fetchCurrentUser,
      });
    },
    [queryClient],
  );

  const resendVerification = useCallback(async (email: string) => {
    return authApi.resendVerification(email);
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setSessionActive(false);
    queryClient.removeQueries({ queryKey: queryKeys.me() });
    queryClient.removeQueries({ queryKey: queryKeys.myRegistrations() });
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    if (!sessionActive) {
      return null;
    }
    const result = await meQuery.refetch();
    return result.data ?? null;
  }, [sessionActive, meQuery]);

  const user = meQuery.data ?? null;
  const initializing = sessionActive && meQuery.isPending;
  const role = user?.role ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role,
      isAuthenticated: Boolean(user),
      isAdmin: isAdminRole(role),
      isAuthor: isAuthorRole(role),
      isUser: isUserRole(role),
      roles: ROLES,
      initializing,
      login,
      register,
      resendVerification,
      logout,
      refreshUser,
    }),
    [
      user,
      role,
      initializing,
      login,
      register,
      resendVerification,
      logout,
      refreshUser,
    ],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
