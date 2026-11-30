// client/src/lib/apiClient.ts
import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from "axios";
import { getToken, clearToken } from "./auth";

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

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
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
      title: "خطأ اتصالات",
      detail: "تعذر الاتصال بالخادم الرئيسي، يرجى التحقق من الشبكة.",
      errors: null,
    };
  }

  const data = typeof response.data === "object" && response.data !== null ? response.data : {};
  const messages = flattenErrors(data.errors);

  let detail = data.detail || data.message || messages.join(" ");
  if (!detail) {
    detail =
      response.status === 429
        ? "محاولات كثيرة خلال وقت قصير، يرجى الانتظار قليلاً ثم المحاولة من جديد."
        : "حدث خطأ أثناء معالجة الطلب.";
  }

  return {
    status: response.status,
    title: data.title || "خطأ في العملية",
    detail,
    errors: data.errors ?? null,
  };
}

apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  (error: AxiosError<ServerErrorBody>): Promise<never> => {
    const formatted = toAppApiError(error);

    // Expired / revoked token: log out. A wrong password on /auth/login also returns 401
    // but there is no stored token to clear and the user is already on the login page.
    if (formatted.status === 401 && getToken()) {
      clearToken();
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(formatted);
  }
);
