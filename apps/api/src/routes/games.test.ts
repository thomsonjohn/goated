import type { GameDetail } from "@squadron/shared";
import { describe, expect, it, vi } from "vitest";
import { IgdbError } from "../igdb/errors";
import { makeApp } from "../test-helpers";

const windWaker: GameDetail = {
  id: 1033,
  name: "The Legend of Zelda: The Wind Waker",
  coverImageId: "co3ohz",
  releaseYear: 2002,
  genres: ["Puzzle", "Adventure"],
  platforms: ["Nintendo GameCube"],
  summary: "Link sets sail to rescue his sister.",
};

describe("GET /games/search", () => {
  it("rejects a query shorter than 2 characters", async () => {
    const app = makeApp();

    const res = await app.request("/games/search?q=z");

    expect(res.status).toBe(400);
    expect(await res.json()).toHaveProperty("error");
  });

  it("returns results from the games service with a trimmed query", async () => {
    const search = vi.fn(async () => [windWaker]);
    const app = makeApp({ games: { search, getById: async () => null } });

    const res = await app.request("/games/search?q=%20zelda%20");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ results: [windWaker] });
    expect(search).toHaveBeenCalledWith("zelda");
  });
});

describe("GET /games/:id", () => {
  it("rejects an id that isn't a number", async () => {
    const app = makeApp();

    const res = await app.request("/games/abc");

    expect(res.status).toBe(400);
  });

  it("returns 404 when the game doesn't exist", async () => {
    const app = makeApp();

    const res = await app.request("/games/999999999");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Game not found" });
  });

  it("returns the game", async () => {
    const getById = vi.fn(async () => windWaker);
    const app = makeApp({ games: { search: async () => [], getById } });

    const res = await app.request("/games/1033");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(windWaker);
    expect(getById).toHaveBeenCalledWith(1033);
  });

  it("returns 502 when IGDB fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const getById = vi.fn(async () => {
      throw new IgdbError(503, "IGDB is down");
    });
    const app = makeApp({ games: { search: async () => [], getById } });

    const res = await app.request("/games/1033");

    expect(res.status).toBe(502);
  });
});
