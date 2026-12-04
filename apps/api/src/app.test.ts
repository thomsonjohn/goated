import { describe, expect, it } from "vitest";
import { makeApp } from "./test-helpers";

describe("GET /health", () => {
  it("returns 200 when the database is up", async () => {
    const app = makeApp();

    const res = await app.request("/health");

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", database: "up" });
  });
});

describe("GET /health when the database is down", () => {
  it("returns 503 and reports the database as down", async () => {
    const app = makeApp({ checkDatabase: async () => false });

    const res = await app.request("/health");

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: "degraded", database: "down" });
  });
});

describe("unknown routes", () => {
  it("return 404 as JSON", async () => {
    const app = makeApp();

    const res = await app.request("/nope");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not found" });
  });
});

describe("middleware", () => {
  it("adds a response time header", async () => {
    const app = makeApp();

    const res = await app.request("/");

    expect(res.headers.get("x-response-time")).toMatch(/^\d+\.\dms$/);
  });
});

describe("CORS", () => {
  it("allows the configured web origin", async () => {
    const app = makeApp();

    const res = await app.request("/health", {
      headers: { Origin: "http://localhost:8081" },
    });

    expect(res.headers.get("access-control-allow-origin")).toBe(
      "http://localhost:8081",
    );
  });

  it("leaves the header off for any other origin", async () => {
    const app = makeApp();

    const res = await app.request("/health", {
      headers: { Origin: "https://evil.example" },
    });

    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
});
