/**
 * Auth service — handles login, signup, and token management.
 *
 * Pattern:
 * - Access token: Saved in-memory (JS variable). Safest route to prevent XSS sniffing.
 * - Refresh token: Saved in Cookie by using js-cookie. JS has access to it.
 */
import Cookies from "js-cookie";
import { apiFetch } from "./api";
import type { AuthData, AuthTokens, UserInfo } from "./types";

// ─── Token storage (In-memory) ───────────────────────────────────

let memoryAccessToken: string | null = null;

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

// ─── Current user storage ────────────────────────────────────────

const CURRENT_USER_KEY = "currentUser";

export function storeUser(user: UserInfo): void {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

export function getCurrentUser(): UserInfo | null {
  const raw = localStorage.getItem(CURRENT_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserInfo;
  } catch {
    return null;
  }
}

export function clearCurrentUser(): void {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function getRefreshToken(): string | null {
  const memoryRefreshToken = Cookies.get("memoryRefreshToken");
  if (memoryRefreshToken){
    return memoryRefreshToken;
  }
  return null;
}

export function storeTokens(tokens: AuthTokens): void {
  memoryAccessToken = tokens.access;
  Cookies.set("memoryRefreshToken", tokens.refresh, {
    expires: 1,
    secure: true,
    sameSite: "strict",
  });
}

export function clearTokens(): void {
  memoryAccessToken = null;
  Cookies.remove("memoryRefreshToken");
  clearCurrentUser();
}

// ─── Auth operations ─────────────────────────────────────────────

/**
 * Log in with email + password.
 * Backend will automatically set an HttpOnly cookie for refresh token.
 */
export async function login(email: string, password: string): Promise<AuthTokens> {
  const data = await apiFetch<AuthData>("/auth/token/", {
    method: "POST",
    body: { email, password },
  });
  storeUser(data.user);
  return data.token;
}

/**
 * Create a new account.
 * Backend will automatically set an HttpOnly cookie for refresh token.
 */
export async function signup(
  email: string,
  password: string,
  confirmPassword: string
): Promise<AuthTokens> {
  const data = await apiFetch<AuthData>("/auth/signup/", {
    method: "POST",
    body: { email, password, confirm_password: confirmPassword },
  });
  storeUser(data.user);
  return data.token;
}

/**
 * Attempts to get a fresh access token using the stored refresh token.
 * Used after a page reload wipes the in-memory access token.
 */
export async function refreshAccessToken(): Promise<string | null> {
  const memoryRefreshToken  = Cookies.get("memoryRefreshToken");
  if (!memoryRefreshToken || isTokenExpired(memoryRefreshToken)) {
    clearTokens();
    return null;
  }
  try {
    const data = await apiFetch<AuthData>("/auth/token/refresh/", {
      method: "POST",
      body: { refresh: memoryRefreshToken },
    });
    memoryAccessToken = data.token.access;
    if (data.token.refresh) {
      Cookies.set("memoryRefreshToken", data.token.refresh);
    }
    return memoryAccessToken;
  } catch {
    clearTokens();
    return null;
  }
}

/**
 * Check if the stored token is expired or not
 */
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

/**
 * Returns a valid access token, trying memory first then refresh token.
 * Used by route loaders to check auth status.
 */
export async function getValidAccessToken(): Promise<string | null> {
  const token = getAccessToken();
  if (token && !isTokenExpired(token)) return token;
  return await refreshAccessToken();
}