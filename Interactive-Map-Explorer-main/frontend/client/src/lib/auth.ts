// src/lib/auth.ts
import { useSyncExternalStore } from "react";

const TOKEN_STORAGE_KEY = "interactive_map_jwt";
const listeners = new Set<() => void>();

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

// 1. Storage Operations
// NOTE: JWTs are currently stored in localStorage for compatibility with the existing
// synchronous auth UI. This is NOT an HttpOnly session and remains readable by same-origin
// JavaScript. See docs/SECURITY-REVIEW.md for the planned cookie + CSRF migration.

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  listeners.forEach((listener) => listener());
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  listeners.forEach((listener) => listener());
}

/** UI-only convenience check. The API remains the authority for token signature,
 * expiry, roles and resource permissions; never use this function to secure an endpoint. */
export function isAuthenticated(): boolean {
  return getUserFromToken(getToken()) !== null;
}

export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 2. Pure Helper: Decode JWT Payload Client-side safely
export function getUserFromToken(token: string | null): AuthUser | null {
  if (!token) return null;
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);

    // An expired token is treated as "not logged in" (the server would reject it anyway).
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) return null;

    // Extraction matching .NET Claims
    const id =
      payload[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
      ] ||
      payload[
        "http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"
      ] ||
      payload.sub ||
      payload.nameid ||
      payload.id;

    const email =
      payload[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
      ] ||
      payload.email;

    const fullName =
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
      payload.name ||
      payload.unique_name;

    const rawRole =
      payload[
        "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
      ] ||
      payload.role;

    if (!id) return null;

    // Format role to PascalCase (e.g. "ADMIN" -> "Admin")
    const formatRole = (r?: string) => {
      if (!r) return "User";
      const upper = r.toUpperCase();
      if (upper === "ADMIN") return "Admin";
      if (upper === "INFLUENCER") return "Influencer";
      return r;
    };

    return {
      id,
      email: email || "",
      fullName: fullName || "",
      role: formatRole(rawRole),
    };
  } catch (error) {
    console.error("Failed to parse JWT payload:", error);
    return null;
  }
}

// 3. React 18+ Custom Hook using useSyncExternalStore
export function useAuth() {
  const token = useSyncExternalStore(subscribeAuth, getToken, () => null);
  const user = getUserFromToken(token);

  return {
    token,
    user,
    isAuthenticated: Boolean(user),
    login: (newToken: string) => setToken(newToken),
    logout: () => clearToken(),
  };
}