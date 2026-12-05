import { describe, expect, it, vi } from "vitest";
import type { IgdbClient } from "./client";
import { pickOfficialGames, searchIgdbGames, type IgdbGame } from "./games";

const zelda: IgdbGame = {
  id: 1025,
  name: "The Legend of Zelda",
  slug: "the-legend-of-zelda",
};

describe("searchIgdbGames", () => {
  it("returns full-text results without a second request", async () => {
    const query = vi.fn<IgdbClient["query"]>(async () => [zelda]);

    const results = await searchIgdbGames({ query }, "zelda");

    expect(results).toEqual([zelda]);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]?.[1]).toContain('search "zelda";');
    expect(query.mock.calls[0]?.[1]).toContain("game_type = (0,2,4,8,9,10,11)");
  });

  it("falls back to a name-contains query when search finds nothing", async () => {
    const query = vi
      .fn<IgdbClient["query"]>()
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([zelda]);

    const results = await searchIgdbGames({ query }, "zeld");

    expect(results).toEqual([zelda]);
    expect(query).toHaveBeenCalledTimes(2);
    expect(query.mock.calls[1]?.[1]).toContain('where name ~ *"zeld"*');
    expect(query.mock.calls[1]?.[1]).toContain("game_type = (0,2,4,8,9,10,11)");
  });
});

describe("pickOfficialGames", () => {
  const game = (id: number, extra: Partial<IgdbGame> = {}): IgdbGame => ({
    id,
    name: `Game ${id}`,
    slug: `game-${id}`,
    ...extra,
  });

  it("drops games tagged as fan-made or unofficial", () => {
    const official = game(1);
    const fanGame = game(2, { keywords: [{ slug: "fangame" }] });
    const hyphenated = game(3, { keywords: [{ slug: "fan-game" }] });
    const romHack = game(4, {
      keywords: [{ slug: "rpg" }, { slug: "romhack" }],
    });
    const unofficial = game(5, { keywords: [{ slug: "unofficial" }] });

    const results = pickOfficialGames([
      official,
      fanGame,
      hyphenated,
      romHack,
      unofficial,
    ]);

    expect(results).toEqual([official]);
  });

  it("puts the most rated or hyped games first and keeps IGDB order for ties", () => {
    const unknownA = game(1);
    const classic = game(2, { total_rating_count: 900 });
    const upcoming = game(3, { hypes: 300 });
    const unknownB = game(4);

    const results = pickOfficialGames([unknownA, classic, upcoming, unknownB]);

    expect(results.map((g) => g.id)).toEqual([2, 3, 1, 4]);
  });

  it("returns at most 20 games", () => {
    const many = Array.from({ length: 30 }, (_, i) => game(i + 1));

    expect(pickOfficialGames(many)).toHaveLength(20);
  });
});
