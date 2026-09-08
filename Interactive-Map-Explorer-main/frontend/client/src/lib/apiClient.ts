// client/src/lib/apiClient.ts
import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from "axios";
import { getToken, clearToken } from "./auth";
import { ProblemDetails } from "@/types/dtos";

export interface AppApiError {
  status: number;
  title: string;
  detail: string;
  errors?: Record<string, string[]> | string[] | null;
}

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

apiClient.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  (error: AxiosError<ProblemDetails | { message?: string; errors?: string[] }>): Promise<never> => {
    if (error.response && error.response.data) {
      const data = error.response.data;
      const problem = data as ProblemDetails;
      const customMessage = (data as { message?: string }).message;

      const formattedError: AppApiError = {
        status: error.response.status,
        title: problem.title || "خطأ في العملية",
        detail: problem.detail || customMessage || "حدث خطأ أثناء معالجة الطلب.",
        errors: problem.errors ?? null,
      };

      if (error.response.status === 401) {
        clearToken();
        if (typeof window !== "undefined" && window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      return Promise.reject(formattedError);
    }

    const fallbackError: AppApiError = {
      status: 500,
      title: "خطأ اتصالات",
      detail: "تعذر الاتصال بالخادم الرئيسي، يرجى التحقق من الشبكة.",
      errors: null,
    };

    return Promise.reject(fallbackError);
  }
);