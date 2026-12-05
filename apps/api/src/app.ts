import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { requestId, type RequestIdVariables } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import type { DiscoverService } from "./discover/service";
import type { GamesService } from "./games/service";
import { IgdbError } from "./igdb/errors";
import { responseTime } from "./middleware/response-time";
import { APP_NAME } from "@squadron/shared";
import { createDiscoverRoutes } from "./routes/discover";
import { createAdminRoutes } from "./routes/admin";
import { createGamesRoutes } from "./routes/games";
import { cors } from "hono/cors";
import { rateLimit } from "./middleware/rate-limit";

export interface AppDeps {
  checkDatabase: () => Promise<boolean>;
  games: GamesService;
  discover: DiscoverService;
  corsOrigins: string[];
  adminToken: string;
}

export function createApp(deps: AppDeps) {
  const app = new Hono<{ Variables: RequestIdVariables }>();
  const limiter = rateLimit({ windowMs: 60_000, limit: 60 });

  app.use(responseTime);
  app.use(requestId());
  app.use(logger());
  app.use(secureHeaders());
  app.use(cors({ origin: deps.corsOrigins, maxAge: 600 }));
  app.use("/games/*", limiter);
  app.use("/discover", limiter);
  app.use("/admin/*", limiter);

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
  app.route("/discover", createDiscoverRoutes(deps.discover));
  app.route("/admin", createAdminRoutes(deps.discover, deps.adminToken));

  app.notFound((c) => c.json({ error: "Not found" }, 404));

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      // bearerAuth throws without a message, but sets WWW-Authenticate.
      const challenge = err.getResponse().headers.get("WWW-Authenticate");
      if (challenge) c.header("WWW-Authenticate", challenge);
      const fallback = err.status === 401 ? "Unauthorized" : "Bad request";
      return c.json({ error: err.message || fallback }, err.status);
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
