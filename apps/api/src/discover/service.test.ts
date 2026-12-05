import type { GameDetail } from "@squadron/shared";
import { describe, expect, it, vi } from "vitest";
import type { GamesService } from "../games/service";
import {
  createDiscoverService,
  type FeaturedPick,
  type FeaturedStore,
} from "./service";

const hades: GameDetail = {
  id: 113112,
  name: "Hades",
  coverImageId: "co39vc",
  releaseYear: 2020,
  genres: ["Role-playing (RPG)"],
  platforms: ["PC (Microsoft Windows)"],
  summary: "Defy the god of the dead.",
};

const celeste: GameDetail = {
  id: 26226,
  name: "Celeste",
  coverImageId: null,
  releaseYear: 2018,
  genres: [],
  platforms: [],
  summary: null,
};

// Knows Hades and Celeste; any other id is "not on IGDB".
function fakeGames(): GamesService {
  const known = new Map([hades, celeste].map((game) => [game.id, game]));
  return {
    search: async () => [],
    getById: vi.fn(async (id: number) => known.get(id) ?? null),
  };
}

function fakeFeatured(
  gameOfTheMoment: FeaturedPick | null = null,
  caughtOurEye: number[] = [],
) {
  const store: FeaturedStore = {
    findGameOfTheMoment: vi.fn(async () => gameOfTheMoment),
    saveGameOfTheMoment: vi.fn(async () => {}),
    findCaughtOurEye: vi.fn(async () => caughtOurEye),
    saveCaughtOurEye: vi.fn(async () => {}),
  };
  return store;
}

describe("discover service: getDiscover", () => {
  it("returns the game of the moment and the list in your order", async () => {
    const featured = fakeFeatured(
      { gameId: hades.id, blurb: "One more run." },
      [celeste.id, hades.id],
    );
    const service = createDiscoverService({ games: fakeGames(), featured });

    const result = await service.getDiscover();

    expect(result.gameOfTheMoment).toEqual({
      blurb: "One more run.",
      game: hades,
    });
    expect(result.caughtOurEye.map((game) => game.name)).toEqual([
      "Celeste",
      "Hades",
    ]);
    expect(result.caughtOurEye[0]).not.toHaveProperty("summary");
  });

  it("returns empty sections when nothing has been set", async () => {
    const service = createDiscoverService({
      games: fakeGames(),
      featured: fakeFeatured(),
    });

    expect(await service.getDiscover()).toEqual({
      gameOfTheMoment: null,
      caughtOurEye: [],
    });
  });
});

describe("discover service: setGameOfTheMoment", () => {
  it("saves the pick when the game exists", async () => {
    const featured = fakeFeatured();
    const service = createDiscoverService({ games: fakeGames(), featured });
    const pick = { gameId: hades.id, blurb: null };

    const result = await service.setGameOfTheMoment(pick);

    expect(featured.saveGameOfTheMoment).toHaveBeenCalledWith(pick);
    expect(result?.game).toEqual(hades);
  });

  it("doesn't save a game IGDB doesn't know", async () => {
    const featured = fakeFeatured();
    const service = createDiscoverService({ games: fakeGames(), featured });

    const result = await service.setGameOfTheMoment({
      gameId: 999999999,
      blurb: null,
    });

    expect(result).toBeNull();
    expect(featured.saveGameOfTheMoment).not.toHaveBeenCalled();
  });
});

describe("discover service: setCaughtOurEye", () => {
  it("saves the list when every game exists", async () => {
    const featured = fakeFeatured();
    const service = createDiscoverService({ games: fakeGames(), featured });

    const result = await service.setCaughtOurEye([celeste.id, hades.id]);

    expect(featured.saveCaughtOurEye).toHaveBeenCalledWith([
      celeste.id,
      hades.id,
    ]);
    expect(result.ok && result.games.map((game) => game.id)).toEqual([
      celeste.id,
      hades.id,
    ]);
  });

  it("saves nothing and names the ids IGDB doesn't know", async () => {
    const featured = fakeFeatured();
    const service = createDiscoverService({ games: fakeGames(), featured });

    const result = await service.setCaughtOurEye([hades.id, 1, 2]);

    expect(result).toEqual({ ok: false, missingIds: [1, 2] });
    expect(featured.saveCaughtOurEye).not.toHaveBeenCalled();
  });
});
