import type { DiscoverResponse } from "@squadron/shared";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "./client";

export const discoverKeys = {
  all: ["discover"] as const,
};

export function useDiscover() {
  return useQuery({
    queryKey: discoverKeys.all,
    queryFn: ({ signal }) => apiGet<DiscoverResponse>("/discover", signal),
    staleTime: 10 * 60 * 1000,
  });
}
