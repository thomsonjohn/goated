import type { GameOfTheMoment } from "@squadron/shared";
import { describe, expect, it, vi } from "vitest";
import { emptyDiscover, makeApp, TEST_ADMIN_TOKEN } from "../test-helpers";

const pick: GameOfTheMoment = {
  blurb: "One more run.",
  game: {
    id: 113112,
    name: "Hades",
    coverImageId: "co39vc",
    releaseYear: 2020,
    genres: ["Role-playing (RPG)"],
    platforms: ["PC (Microsoft Windows)"],
    summary: "Defy the god of the dead.",
  },
};

function put(body: unknown, token: string | null = TEST_ADMIN_TOKEN) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return { method: "PUT", headers, body: JSON.stringify(body) };
}

describe("GET /discover", () => {
  it("returns the discover service's result", async () => {
    const app = makeApp({
      discover: {
        ...emptyDiscover,
        getDiscover: async () => ({ gameOfTheMoment: pick, caughtOurEye: [] }),
      },
    });

    const res = await app.request("/discover");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      gameOfTheMoment: pick,
      caughtOurEye: [],
    });
  });
});

describe("PUT /admin/game-of-the-moment", () => {
  const valid = { gameId: 113112, blurb: "One more run." };

  it("rejects a request without a token", async () => {
    const app = makeApp();

    const res = await app.request(
      "/admin/game-of-the-moment",
      put(valid, null),
    );

    expect(res.status).toBe(401);
    expect(res.headers.get("WWW-Authenticate")).toContain("Bearer");
  });

  it("rejects a wrong token", async () => {
    const app = makeApp();

    const res = await app.request(
      "/admin/game-of-the-moment",
      put(valid, "wrong-token"),
    );

    expect(res.status).toBe(401);
  });

  it("rejects a missing game id", async () => {
    const app = makeApp();

    const res = await app.request(
      "/admin/game-of-the-moment",
      put({ blurb: "No game here." }),
    );

    expect(res.status).toBe(400);
  });

  it("returns 404 for an unknown game", async () => {
    const app = makeApp();

    const res = await app.request("/admin/game-of-the-moment", put(valid));

    expect(res.status).toBe(404);
  });

  it("saves the pick", async () => {
    const setGameOfTheMoment = vi.fn(async () => pick);
    const app = makeApp({
      discover: { ...emptyDiscover, setGameOfTheMoment },
    });

    const res = await app.request("/admin/game-of-the-moment", put(valid));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(pick);
    expect(setGameOfTheMoment).toHaveBeenCalledWith(valid);
  });
});

describe("PUT /admin/caught-our-eye", () => {
  const valid = { gameIds: [113112, 26226] };

  it("rejects a request without a token", async () => {
    const app = makeApp();

    const res = await app.request("/admin/caught-our-eye", put(valid, null));

    expect(res.status).toBe(401);
  });

  it("rejects more than 10 games", async () => {
    const app = makeApp();
    const gameIds = Array.from({ length: 11 }, (_, index) => index + 1);

    const res = await app.request("/admin/caught-our-eye", put({ gameIds }));

    expect(res.status).toBe(400);
  });

  it("rejects the same game twice", async () => {
    const app = makeApp();

    const res = await app.request(
      "/admin/caught-our-eye",
      put({ gameIds: [113112, 113112] }),
    );

    expect(res.status).toBe(400);
  });

  it("returns 404 with the ids IGDB doesn't know", async () => {
    const app = makeApp({
      discover: {
        ...emptyDiscover,
        setCaughtOurEye: async () => ({ ok: false, missingIds: [26226] }),
      },
    });

    const res = await app.request("/admin/caught-our-eye", put(valid));

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "Games not found",
      missingIds: [26226],
    });
  });

  it("saves the list", async () => {
    const setCaughtOurEye = vi.fn(async () => ({
      ok: true as const,
      games: [pick.game],
    }));
    const app = makeApp({ discover: { ...emptyDiscover, setCaughtOurEye } });

    const res = await app.request("/admin/caught-our-eye", put(valid));

    expect(res.status).toBe(200);
    expect(setCaughtOurEye).toHaveBeenCalledWith(valid.gameIds);
  });
});
