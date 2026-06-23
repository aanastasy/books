import type { AuthTokens } from "../types/auth";

const ACCESS_TOKEN_KEY = "auth.accessToken";
const REFRESH_TOKEN_KEY = "auth.refreshToken";
const EXPIRES_AT_KEY = "auth.expiresAt";

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getExpiresAt(): number {
  const raw = localStorage.getItem(EXPIRES_AT_KEY);
  return raw ? Number(raw) : 0;
}

export function setTokens({ accessToken, refreshToken, expiresIn }: AuthTokens): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  const expiresAt = Date.now() + Number(expiresIn) * 1000;
  localStorage.setItem(EXPIRES_AT_KEY, String(expiresAt));
}

export function updateAccessToken({
  accessToken,
  expiresIn,
}: Pick<AuthTokens, "accessToken" | "expiresIn">): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  const expiresAt = Date.now() + Number(expiresIn) * 1000;
  localStorage.setItem(EXPIRES_AT_KEY, String(expiresAt));
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(EXPIRES_AT_KEY);
}

export function hasStoredSession(): boolean {
  return Boolean(getAccessToken() && getRefreshToken());
}

export function isAccessTokenExpired(bufferMs = 30_000): boolean {
  const expiresAt = getExpiresAt();
  if (!expiresAt) return true;
  return Date.now() >= expiresAt - bufferMs;
}
