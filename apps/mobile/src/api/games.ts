import type { GameDetail, GameSearchResponse } from "@goated/shared";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiGet } from "./client";

export const gameKeys = {
  search: (query: string) => ["games", "search", query] as const,
  detail: (id: number) => ["games", "detail", id] as const,
};

export function useGameSearch(query: string, enabled: boolean) {
  return useQuery({
    queryKey: gameKeys.search(query),
    queryFn: ({ signal }) =>
      apiGet<GameSearchResponse>(
        `/games/search?query=${encodeURIComponent(query)}`,
        signal,
      ),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useGame(id: number) {
  return useQuery({
    queryKey: gameKeys.detail(id),
    queryFn: ({ signal }) => apiGet<GameDetail>(`/games/${id}`, signal),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 60 * 60 * 1000,
  });
}
