import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { requestId, type RequestIdVariables } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import type { GamesService } from "./games/service";
import { IgdbError } from "./igdb/errors";
import { responseTime } from "./middleware/response-time";
import { APP_NAME } from "@goated/shared";
import { createGamesRoutes } from "./routes/games";
import { cors } from "hono/cors";
import { rateLimit } from "./middleware/rate-limit";

export interface AppDeps {
  checkDatabase: () => Promise<boolean>;
  games: GamesService;
  corsOrigins: string[];
}

export function createApp(deps: AppDeps) {
  const app = new Hono<{ Variables: RequestIdVariables }>();

  app.use(responseTime);
  app.use(requestId());
  app.use(logger());
  app.use(secureHeaders());
  app.use(cors({ origin: deps.corsOrigins, maxAge: 600 }));
  app.use("/games/*", rateLimit({ windowMs: 60_000, limit: 60 }));

  app.get("/", (c) =>
    c.json({ name: APP_NAME, message: "Deployed from GitHub 🚀" }),
  );

  app.get("/health", async (c) => {
    const databaseUp = await deps.checkDatabase();
    return c.json(
      {
        status: databaseUp ? "ok" : "degraded",
        database: databaseUp ? "up" : "down",
      },
      databaseUp ? 200 : 503,
    );
  });

  app.route("/games", createGamesRoutes(deps.games));

  app.notFound((c) => c.json({ error: "Not found" }, 404));

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      return c.json({ error: err.message }, err.status);
    }
    console.error(`[${c.get("requestId")}]`, err);
    if (err instanceof IgdbError) {
      return c.json(
        {
          error: "Game data is unavailable right now. Try again soon.",
        },
        502,
      );
    }
    return c.json({ error: "Internal Server Error" }, 500);
  });

  return app;
}
