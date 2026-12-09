import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import { toast } from "@/hooks/use-toast";
import type { FavoriteIdsDto, FavoriteKind } from "@/types/dtos";

const IDS_KEY = ["favorites", "ids"] as const;

export function useFavorites() {
  const { isAuthenticated } = useAuth();
  const { tr } = useLanguage();
  const queryClient = useQueryClient();

  const { data } = useQuery<FavoriteIdsDto>({
    queryKey: IDS_KEY,
    queryFn: async () => (await apiClient.get<FavoriteIdsDto>("/favorites/ids")).data,
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const toggle = useMutation({
    mutationFn: async ({ kind, id, save }: { kind: FavoriteKind; id: string; save: boolean }) => {
      const url = `/favorites/${kind}/${encodeURIComponent(id)}`;
      if (save) await apiClient.put(url);
      else await apiClient.delete(url);
    },
    // Optimistic: the heart flips immediately and is rolled back if the request fails.
    onMutate: async ({ kind, id, save }) => {
      await queryClient.cancelQueries({ queryKey: IDS_KEY });
      const previous = queryClient.getQueryData<FavoriteIdsDto>(IDS_KEY);
      const key = kind === "places" ? "places" : "hotels";
      const normalized = id.toLowerCase();

      queryClient.setQueryData<FavoriteIdsDto>(IDS_KEY, (current) => {
        const base = current ?? { places: [], hotels: [] };
        const list = base[key].filter((item) => item !== normalized);
        return { ...base, [key]: save ? [...list, normalized] : list };
      });

      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(IDS_KEY, context.previous);
      toast({
        title: tr("تعذر تحديث المفضلة", "Could not update favourites"),
        description: (error as { detail?: string })?.detail || tr("حاول مرة أخرى لاحقاً.", "Please try again later."),
        variant: "destructive",
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const isFavorite = (kind: FavoriteKind, id: string) =>
    (kind === "places" ? data?.places : data?.hotels)?.includes(id.toLowerCase()) ?? false;

  return {
    isFavorite,
    toggle: (kind: FavoriteKind, id: string) => toggle.mutate({ kind, id, save: !isFavorite(kind, id) }),
    isAuthenticated,
  };
}
