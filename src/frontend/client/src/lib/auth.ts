import { useSyncExternalStore } from "react";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
}

const listeners = new Set<() => void>();
const serverSnapshot: AuthState = { user: null, loading: true };
let state: AuthState = serverSnapshot;
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

function publish(next: AuthState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export function setAuthUser(user: AuthUser | null, loading = false) {
  publish({ user, loading });
}

export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const item = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return item ? decodeURIComponent(item.slice(prefix.length)) : null;
}

async function ensureCsrfToken(): Promise<string> {
  let token = readCookie("XSRF-TOKEN");
  if (!token) {
    const response = await fetch(`${API_BASE}/auth/csrf`, { credentials: "include" });
    if (!response.ok) throw new Error("Unable to initialize secure session.");
    token = readCookie("XSRF-TOKEN");
  }
  if (!token) throw new Error("CSRF token cookie was not created.");
  return token;
}

export async function refreshAuth(): Promise<AuthUser | null> {
  try {
    // Remove the previous browser-stored JWT once; all future requests use the HttpOnly cookie.
    if (typeof window !== "undefined") window.localStorage.removeItem("interactive_map_jwt");
    const response = await fetch(`${API_BASE}/auth/me`, { credentials: "include" });
    if (!response.ok) {
      setAuthUser(null);
      return null;
    }
    const dto = await response.json();
    const user: AuthUser = {
      id: dto.id,
      email: dto.email ?? "",
      fullName: dto.fullName ?? "",
      role: dto.userRole ?? "User",
    };
    setAuthUser(user);
    return user;
  } catch {
    setAuthUser(null);
    return null;
  }
}

export async function logoutAuth(): Promise<void> {
  try {
    const csrf = await ensureCsrfToken();
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: { "X-XSRF-TOKEN": csrf },
    });
  } catch {
    // Clear the local auth view even if the network is unavailable; the cookie expires server-side.
  } finally {
    setAuthUser(null);
  }
}

export function useAuth() {
  const snapshot = useSyncExternalStore(subscribeAuth, () => state, () => serverSnapshot);
  return {
    user: snapshot.user,
    loading: snapshot.loading,
    isAuthenticated: Boolean(snapshot.user),
    login: refreshAuth,
    logout: logoutAuth,
  };
}
