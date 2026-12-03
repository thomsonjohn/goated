import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { requestId, type RequestIdVariables } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { responseTime } from "./middleware/response-time";
import { APP_NAME } from "@goated/shared";

export interface AppDeps {
  checkDatabase: () => Promise<boolean>;
}

export function createApp(deps: AppDeps) {
  const app = new Hono<{ Variables: RequestIdVariables }>();

  app.use(responseTime);
  app.use(requestId());
  app.use(logger());
  app.use(secureHeaders());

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

  app.notFound((c) => c.json({ error: "Not found" }, 404));

  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      return err.getResponse();
    }
    console.error(`[${c.get("requestId")}]`, err);
    return c.json({ error: "Internal Server Error" }, 500);
  });

  return app;
}
