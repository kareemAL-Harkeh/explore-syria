import { useEffect, useState } from "react";

const tokenStorageKey = "interactive_map_jwt";
const listeners = new Set<() => void>();

export function getToken() {
  return typeof window !== "undefined"
    ? localStorage.getItem(tokenStorageKey)
    : null;
}

export function setToken(token: string) {
  localStorage.setItem(tokenStorageKey, token);
  listeners.forEach((listener) => listener());
}

export function clearToken() {
  localStorage.removeItem(tokenStorageKey);
  listeners.forEach((listener) => listener());
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function useAuth() {
  const [token, setTokenState] = useState(getToken());

  useEffect(() => {
    const listener = () => setTokenState(getToken());
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    token,
    isAuthenticated: Boolean(token),
    login: (value: string) => setToken(value),
    logout: () => clearToken(),
  };
}

export async function fetchWithAuth(input: RequestInfo, init: RequestInit = {}) {
  const token = getToken();
  const headers = new Headers(init.headers ?? undefined);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(input, {
    ...init,
    headers,
    credentials: "include",
  });
}
