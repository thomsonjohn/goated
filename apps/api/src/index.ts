import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { pool } from "./db/client";
import { checkDatabase } from "./db/health";
import { env } from "./env";

const app = createApp({ checkDatabase });

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(`API listening on port ${info.port} (${env.NODE_ENV})`);
});

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
