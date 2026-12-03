import { describe, expect, it } from "vitest";
import { createApp } from "./app";

describe("GET /health", () => {
  it("returns 200 when the database is up", async () => {
    const app = createApp({ checkDatabase: async () => true });

    const res = await app.request("/health");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", database: "up" });
  });
});

describe("GET /health when the database is down", () => {
  it("returns 503 and reports the database as down", async () => {
    const app = createApp({ checkDatabase: async () => false });

    const res = await app.request("/health");

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: "degraded", database: "down" });
  });
});

describe("unknown routes", () => {
  it("return 404 as JSON", async () => {
    const app = createApp({ checkDatabase: async () => true });

    const res = await app.request("/nope");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not found" });
  });
});

describe("middleware", () => {
  it("adds a response time header", async () => {
    const app = createApp({ checkDatabase: async () => true });

    const res = await app.request("/");

    expect(res.headers.get("x-response-time")).toMatch(/^\d+\.\dms$/);
  });
});
