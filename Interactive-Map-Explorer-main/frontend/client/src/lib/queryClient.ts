// client/src/lib/queryClient.ts
import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { getToken } from "./auth";

export const defaultQueryFn: QueryFunction = async ({ queryKey }) => {
  // تحويل عناصر queryKey إلى مسار نصي صريح لتجنب خطأ Overload في fetch
  const path = queryKey.map((key) => String(key)).join("/");
  const url = path.startsWith("http") || path.startsWith("/") ? path : `/${path}`;
  
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { headers });

  if (!res.ok) {
    let errorMessage = `HTTP Error: ${res.status}`;
    try {
      const errorData = await res.json();
      errorMessage = errorData.detail || errorData.message || errorMessage;
    } catch {
      // التجاهل في حال لم تكن الاستجابة JSON
    }
    throw new Error(errorMessage);
  }

  return res.json();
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