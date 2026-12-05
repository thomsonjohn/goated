import type { DiscoverResponse } from "@goated/shared";
import { Hono } from "hono";
import type { DiscoverService } from "../discover/service";

export function createDiscoverRoutes(discover: DiscoverService) {
  const routes = new Hono();

  routes.get("/", async (c) => {
    const result = await discover.getDiscover();
    c.header("Cache-Control", "public, max-age=300");
    return c.json(result satisfies DiscoverResponse);
  });

  return routes;
}
