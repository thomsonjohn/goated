import { Hono } from "hono";
import { APP_NAME } from "@goated/shared";

export interface AppDeps {
  checkDatabase: () => Promise<boolean>;
}

export function createApp(deps: AppDeps) {
  const app = new Hono();

  app.get("/", (c) => c.json({ name: APP_NAME }));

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

  return app;
}
