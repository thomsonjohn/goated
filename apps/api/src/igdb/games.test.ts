import { describe, expect, it, vi } from "vitest";
import type { IgdbClient } from "./client";
import { searchIgdbGames, type IgdbGame } from "./games";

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
  });
});
