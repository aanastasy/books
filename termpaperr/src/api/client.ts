import type { ApiMessage } from "../types/api";
import { ApiError } from "../types/api";
import type { AuthTokens } from "../types/auth";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  isAccessTokenExpired,
  setTokens,
} from "./authStorage";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

let refreshPromise: Promise<string> | null = null;
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  skipRefresh?: boolean;
}

async function parseJsonResponse(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function createApiError(response: { status: number }, data: unknown): ApiError {
  const messageData = data as ApiMessage | null;
  const message =
    (messageData &&
      typeof messageData.message === "string" &&
      messageData.message) ||
    `Request failed (${response.status})`;
  return new ApiError(message, response.status, data);
}

async function performRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error("No refresh token");
  }

  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        const data = await parseJsonResponse(response);
        if (!response.ok) {
          throw createApiError(response, data);
        }
        const tokens = data as AuthTokens;
        setTokens(tokens);
        return tokens.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function ensureValidAccessToken(): Promise<string | null> {
  if (!getAccessToken() || !isAccessTokenExpired()) {
    return getAccessToken();
  }

  if (!getRefreshToken()) {
    return null;
  }

  try {
    return await performRefresh();
  } catch {
    clearTokens();
    onUnauthorized?.();
    return null;
  }
}

function buildHeaders(
  options: ApiRequestOptions,
  accessToken: string | null,
): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return headers;
}

async function fetchWithAuth<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { skipAuth = false, skipRefresh = false, ...fetchOptions } = options;

  let accessToken = skipAuth ? null : await ensureValidAccessToken();

  const doFetch = (token: string | null) =>
    fetch(`${API_BASE}${path}`, {
      ...fetchOptions,
      headers: buildHeaders(fetchOptions, token),
    });

  let response = await doFetch(accessToken);
  let data = await parseJsonResponse(response);

  if (
    response.status === 401 &&
    !skipAuth &&
    !skipRefresh &&
    getRefreshToken()
  ) {
    try {
      accessToken = await performRefresh();
      response = await doFetch(accessToken);
      data = await parseJsonResponse(response);
    } catch {
      clearTokens();
      onUnauthorized?.();
      throw createApiError({ status: 401 }, { message: "Unauthorized" });
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      clearTokens();
      onUnauthorized?.();
    }
    throw createApiError(response, data);
  }

  return data as T;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  return fetchWithAuth<T>(path, options);
}
