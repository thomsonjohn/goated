import { Hono } from "hono";
import { APP_NAME } from "@goated/shared";

export function createApp() {
  const app = new Hono();

  app.get("/", (c) => c.json({ name: APP_NAME }));

  return app;
}
