import {
  SetCaughtOurEyeSchema,
  SetGameOfTheMomentSchema,
} from "@squadron/shared";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import type { DiscoverService } from "../discover/service";

export function createAdminRoutes(
  discover: DiscoverService,
  adminToken: string,
) {
  const routes = new Hono();

  // Every admin route needs "Authorization: Bearer <ADMIN_TOKEN>".
  routes.use(bearerAuth({ token: adminToken }));

  routes.put("/game-of-the-moment", async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = SetGameOfTheMomentSchema.safeParse(body);
    if (!parsed.success) {
      throw new HTTPException(400, { message: z.prettifyError(parsed.error) });
    }

    const { gameId, blurb } = parsed.data;
    const result = await discover.setGameOfTheMoment({
      gameId,
      blurb: blurb ?? null,
    });
    if (!result) {
      return c.json({ error: "Game not found" }, 404);
    }
    return c.json(result);
  });

  routes.put("/caught-our-eye", async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const parsed = SetCaughtOurEyeSchema.safeParse(body);
    if (!parsed.success) {
      throw new HTTPException(400, { message: z.prettifyError(parsed.error) });
    }

    const result = await discover.setCaughtOurEye(parsed.data.gameIds);
    if (!result.ok) {
      return c.json(
        { error: "Games not found", missingIds: result.missingIds },
        404,
      );
    }
    return c.json({ caughtOurEye: result.games });
  });

  return routes;
}
