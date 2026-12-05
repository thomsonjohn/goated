import type { GameDetail } from "@squadron/shared";
import { describe, expect, it, vi } from "vitest";
import type { IgdbClient } from "../igdb/client";
import { IgdbError } from "../igdb/errors";
import type { IgdbGame } from "../igdb/games";
import { createGamesService, type CachedGame, type GameStore } from "./service";

const windWaker: IgdbGame = {
  id: 1033,
  name: "The Legend of Zelda: The Wind Waker",
  slug: "the-legend-of-zelda-the-wind-waker",
  summary: "Link sets sail to rescue his sister.",
  first_release_date: 1039737600, // 13 December 2002
  cover: { image_id: "co3ohz" },
  genres: [
    { id: 9, name: "Puzzle" },
    { id: 31, name: "Adventure" },
  ],
  platforms: [{ name: "Nintendo GameCube" }],
};

const cachedWindWaker: GameDetail = {
  id: 1033,
  name: "Wind Waker (cached)",
  coverImageId: "co3ohz",
  releaseYear: 2002,
  genres: ["Adventure", "Puzzle"],
  platforms: ["Nintendo GameCube"],
  summary: null,
};

const DAY_MS = 24 * 60 * 60 * 1000;

function fakeIgdb(query: IgdbClient["query"] = async () => [windWaker]) {
  const spy = vi.fn(query);
  return { igdb: { query: spy }, query: spy };
}

function fakeStore(cached: CachedGame | null = null) {
  const store: GameStore = {
    find: vi.fn(async () => cached),
    save: vi.fn(async () => {}),
  };
  return store;
}

describe("games service: search", () => {
  it("maps IGDB games and caches by the normalised query", async () => {
    const { igdb, query } = fakeIgdb();
    const service = createGamesService({ igdb, store: fakeStore() });

    const first = await service.search("Zelda");
    const second = await service.search("  zelda ");

    expect(first).toEqual([
      {
        id: 1033,
        name: "The Legend of Zelda: The Wind Waker",
        coverImageId: "co3ohz",
        releaseYear: 2002,
        genres: ["Puzzle", "Adventure"],
        platforms: ["Nintendo GameCube"],
      },
    ]);
    expect(second).toBe(first);
    expect(query).toHaveBeenCalledTimes(1);
  });
});

describe("games service: getById", () => {
  it("serves a fresh cached copy without calling IGDB", async () => {
    const now = Date.now();
    const { igdb, query } = fakeIgdb();
    const store = fakeStore({
      game: cachedWindWaker,
      lastSyncedAt: new Date(now - DAY_MS),
    });
    const service = createGamesService({ igdb, store, now: () => now });

    const game = await service.getById(1033);

    expect(game).toEqual(cachedWindWaker);
    expect(query).not.toHaveBeenCalled();
  });

  it("refreshes a stale copy from IGDB and saves it", async () => {
    const now = Date.now();
    const { igdb } = fakeIgdb();
    const store = fakeStore({
      game: cachedWindWaker,
      lastSyncedAt: new Date(now - 8 * DAY_MS),
    });
    const service = createGamesService({ igdb, store, now: () => now });

    const game = await service.getById(1033);

    expect(game?.name).toBe("The Legend of Zelda: The Wind Waker");
    expect(store.save).toHaveBeenCalledWith(windWaker);
  });

  it("falls back to the stale copy when IGDB is down", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const now = Date.now();
    const { igdb } = fakeIgdb(async () => {
      throw new IgdbError(503, "IGDB is down");
    });
    const store = fakeStore({
      game: cachedWindWaker,
      lastSyncedAt: new Date(now - 8 * DAY_MS),
    });
    const service = createGamesService({ igdb, store, now: () => now });

    expect(await service.getById(1033)).toEqual(cachedWindWaker);
  });

  it("returns null when IGDB has no game with that id", async () => {
    const { igdb } = fakeIgdb(async () => []);
    const service = createGamesService({ igdb, store: fakeStore() });

    expect(await service.getById(999999999)).toBeNull();
  });
});
