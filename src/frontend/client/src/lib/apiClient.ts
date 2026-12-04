// client/src/lib/apiClient.ts
import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from "axios";
import { setAuthUser } from "./auth";
import { currentLanguage, localizeServerMessage } from "./serverMessages";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export interface AppApiError {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string[]> | string[] | null;
}

type ServerErrorBody = {
  title?: string;
  detail?: string;
  message?: string;
  errors?: Record<string, string[]> | string[];
} | string | undefined;

let csrfInitialization: Promise<void> | null = null;

async function ensureCsrfCookie(): Promise<void> {
  if (typeof document === "undefined" || document.cookie.includes("XSRF-TOKEN=")) return;
  if (!csrfInitialization) {
    csrfInitialization = axios.get(`${API_BASE}/auth/csrf`, { withCredentials: true })
      .then(() => undefined)
      .finally(() => { csrfInitialization = null; });
  }
  await csrfInitialization;
}

export const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  withXSRFToken: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    const method = (config.method || "get").toUpperCase();
    const safeMethod = ["GET", "HEAD", "OPTIONS"].includes(method);
    if (!safeMethod) await ensureCsrfCookie();
    if (!safeMethod && typeof document !== "undefined") {
      const cookie = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith("XSRF-TOKEN="));
      if (cookie) config.headers.set("X-XSRF-TOKEN", decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)));
    }
    return config;
  },
  (error: unknown) => Promise.reject(error)
);

/** Flattens every shape of "errors" the backend can send into readable sentences. */
export function flattenErrors(errors: unknown): string[] {
  if (!errors) return [];
  if (Array.isArray(errors)) return errors.map(String);
  if (typeof errors === "object") {
    return Object.values(errors as Record<string, unknown>).flatMap((value) =>
      Array.isArray(value) ? value.map(String) : [String(value)]
    );
  }
  return [String(errors)];
}

/** Turns an axios error into the AppApiError shape used by the whole UI. */
export function toAppApiError(error: AxiosError<ServerErrorBody>): AppApiError {
  const response = error.response;

  if (!response) {
    return {
      status: 0,
      title: currentLanguage() === "en" ? "Connection error" : "خطأ اتصالات",
      detail: currentLanguage() === "en" ? "Could not reach the server. Please check your network." : "تعذر الاتصال بالخادم الرئيسي، يرجى التحقق من الشبكة.",
      errors: null,
    };
  }

  const data = typeof response.data === "object" && response.data !== null ? response.data : {};
  const messages = flattenErrors(data.errors);

  const isEn = currentLanguage() === "en";
  let detail = localizeServerMessage(data.detail || data.message || messages.join(" "));
  if (!detail) {
    detail =
      response.status === 429
        ? isEn ? "Too many attempts in a short time. Please wait a moment and try again." : "محاولات كثيرة خلال وقت قصير، يرجى الانتظار قليلاً ثم المحاولة من جديد."
        : isEn ? "An error occurred while processing the request." : "حدث خطأ أثناء معالجة الطلب.";
  }

  return {
    status: response.status,
    title: data.title || (isEn ? "Operation error" : "خطأ في العملية"),
    detail,
    errors: data.errors ?? null,
  };
}

apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  (error: AxiosError<ServerErrorBody>): Promise<never> => {
    const formatted = toAppApiError(error);

    // A 401 from a protected endpoint means the cookie session is no longer valid.
    if (formatted.status === 401 && typeof window !== "undefined" && window.location.pathname !== "/login" && !window.location.pathname.startsWith("/register")) {
      setAuthUser(null);
      if (!error.config?.url?.includes("/auth/me")) window.location.href = "/login";
    }

    return Promise.reject(formatted);
  }
);
