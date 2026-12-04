import { createApp, type AppDeps } from "./app";
import type { GamesService } from "./games/service";

export const emptyGames: GamesService = {
  search: async () => [],
  getById: async () => null,
};

export function makeApp(overrides: Partial<AppDeps> = {}) {
  return createApp({
    checkDatabase: async () => true,
    games: emptyGames,
    corsOrigins: ["http://localhost:8081"],
    ...overrides,
  });
}
