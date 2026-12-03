import { serve } from "@hono/node-server";
import { createApp } from "./app";
import { env } from "./env";
import { checkDatabase } from "./db/health";

const app = createApp({ checkDatabase });

serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});
