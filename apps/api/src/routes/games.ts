import {
  GameIdSchema,
  GameSearchQuerySchema,
  type GameSearchResponse,
} from "@squadron/shared";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import type { GamesService } from "../games/service";

export function createGamesRoutes(games: GamesService) {
  const routes = new Hono();

  routes.get("/search", async (c) => {
    const parsed = GameSearchQuerySchema.safeParse({ q: c.req.query("q") });
    if (!parsed.success) {
      throw new HTTPException(400, { message: z.prettifyError(parsed.error) });
    }

    const results = await games.search(parsed.data.q);
    c.header("Cache-Control", "public, max-age=300");
    return c.json({ results } satisfies GameSearchResponse);
  });

  routes.get("/:id", async (c) => {
    const parsed = GameIdSchema.safeParse(c.req.param("id"));
    if (!parsed.success) {
      throw new HTTPException(400, {
        message: "Game id must be a positive whole number",
      });
    }

    const game = await games.getById(parsed.data);
    if (!game) {
      return c.json({ error: "Game not found" }, 404);
    }

    c.header("Cache-Control", "public, max-age=3600");
    return c.json(game);
  });

  return routes;
}
