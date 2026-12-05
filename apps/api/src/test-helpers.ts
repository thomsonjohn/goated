import { createApp, type AppDeps } from "./app";
import type { DiscoverService } from "./discover/service";
import type { GamesService } from "./games/service";

export const TEST_ADMIN_TOKEN = "test-admin-token-that-is-long-enough";

export const emptyGames: GamesService = {
  search: async () => [],
  getById: async () => null,
};

export const emptyDiscover: DiscoverService = {
  getDiscover: async () => ({ gameOfTheMoment: null, caughtOurEye: [] }),
  setGameOfTheMoment: async () => null,
  setCaughtOurEye: async () => ({ ok: true, games: [] }),
};

export function makeApp(overrides: Partial<AppDeps> = {}) {
  return createApp({
    checkDatabase: async () => true,
    games: emptyGames,
    discover: emptyDiscover,
    corsOrigins: ["http://localhost:8081"],
    adminToken: TEST_ADMIN_TOKEN,
    ...overrides,
  });
}
