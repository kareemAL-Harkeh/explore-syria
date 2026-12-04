// client/src/lib/queryClient.ts
import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { apiClient, type AppApiError } from "./apiClient";
import { currentLanguage } from "./serverMessages";

/**
 * Default query function: the queryKey is a path such as ["/api/regions"] or ["api", "regions", id].
 * Requests go through apiClient so the base URL, auth header and error handling are the same as everywhere else.
 */
export const defaultQueryFn: QueryFunction = async ({ queryKey }) => {
  const rawPath = queryKey.map((key) => String(key)).join("/");
  const path = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;

  // apiClient already has "/api" as its baseURL, so strip it from the key to avoid "/api/api/...".
  const relativePath = path.replace(/^\/api(?=\/|$)/, "") || "/";

  try {
    const response = await apiClient.get(relativePath);
    return response.data;
  } catch (error) {
    const apiError = error as AppApiError;
    throw new Error(apiError?.detail || (currentLanguage() === "en" ? "An error occurred while processing the request." : "حدث خطأ أثناء معالجة الطلب."));
  }
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn,
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
