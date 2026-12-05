import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { pool } from "./db/client";
import { checkDatabase } from "./db/health";
import { env } from "./env";
import { createDiscoverService } from "./discover/service";
import { featuredStore } from "./discover/store";
import { createGamesService } from "./games/service";
import { gameStore } from "./games/store";
import { createIgdbClient } from "./igdb/client";
import { createTokenProvider } from "./igdb/token";

const tokens = createTokenProvider({
  clientId: env.TWITCH_CLIENT_ID,
  clientSecret: env.TWITCH_CLIENT_SECRET,
});
const igdb = createIgdbClient({ clientId: env.TWITCH_CLIENT_ID, tokens });
const games = createGamesService({ igdb, store: gameStore });
const discover = createDiscoverService({
  games,
  featured: featuredStore,
});

const app = createApp({
  checkDatabase,
  games,
  discover,
  corsOrigins: env.CORS_ORIGINS,
  adminToken: env.ADMIN_TOKEN,
});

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
