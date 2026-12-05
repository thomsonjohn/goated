import type { GameDetail, GameSummary } from "@squadron/shared";
import type { IgdbClient } from "../igdb/client";
import {
  getIgdbGame,
  searchIgdbGames,
  toGameDetail,
  toGameSummary,
  type IgdbGame,
} from "../igdb/games";
import { createTtlCache } from "./cache";

const SEARCH_TTL_MS = 10 * 60 * 1000;
const GAME_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface CachedGame {
  game: GameDetail;
  lastSyncedAt: Date;
}

export interface GameStore {
  find(id: number): Promise<CachedGame | null>;
  save(game: IgdbGame): Promise<void>;
}

export interface GamesService {
  search(query: string): Promise<GameSummary[]>;
  getById(id: number): Promise<GameDetail | null>;
}

interface GameServiceDeps {
  igdb: IgdbClient;
  store: GameStore;
  now?: () => number;
}

export function createGamesService(deps: GameServiceDeps): GamesService {
  const now = deps.now ?? Date.now;
  const searchCache = createTtlCache<GameSummary[]>({
    ttlMs: SEARCH_TTL_MS,
    maxEntries: 500,
    now,
  });

  return {
    async search(query) {
      const key = query.trim().toLowerCase();
      const cached = searchCache.get(key);
      if (cached) return cached;

      const results = (await searchIgdbGames(deps.igdb, key)).map(
        toGameSummary,
      );
      searchCache.set(key, results);
      return results;
    },

    async getById(id) {
      const cached = await deps.store.find(id);
      if (cached && now() - cached.lastSyncedAt.getTime() < GAME_MAX_AGE_MS) {
        return cached.game;
      }

      try {
        const fresh = await getIgdbGame(deps.igdb, id);
        if (!fresh) return null;
        await deps.store.save(fresh);
        return toGameDetail(fresh);
      } catch (error) {
        if (cached) {
          console.warn(
            `IGDB refresh failed for game ${id}, serving the cached copy`,
            error,
          );
          return cached.game;
        }
        throw error;
      }
    },
  };
}
