import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { rateLimit } from "./rate-limit";

function makeLimitedApp(now: () => number) {
  const app = new Hono();
  app.use(rateLimit({ windowMs: 60_000, limit: 2, now }));
  app.get("/", (c) => c.json({ ok: true }));
  return app;
}

function from(ip: string) {
  return { headers: { "X-Forwarded-For": ip } };
}

describe("rateLimit", () => {
  it("allows the limit, then returns 429 until the window resets", async () => {
    let time = 0;
    const app = makeLimitedApp(() => time);

    expect((await app.request("/", from("1.1.1.1"))).status).toBe(200);
    expect((await app.request("/", from("1.1.1.1"))).status).toBe(200);

    const blocked = await app.request("/", from("1.1.1.1"));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("60");

    time = 60_000;
    expect((await app.request("/", from("1.1.1.1"))).status).toBe(200);
  });

  it("counts each client separately", async () => {
    const app = makeLimitedApp(() => 0);

    await app.request("/", from("1.1.1.1"));
    await app.request("/", from("1.1.1.1"));

    expect((await app.request("/", from("2.2.2.2"))).status).toBe(200);
  });

  it("can't be dodged by faking an earlier X-Forwarded-For entry", async () => {
    const app = makeLimitedApp(() => 0);

    await app.request("/", from("1.1.1.1"));
    await app.request("/", from("1.1.1.1"));

    expect((await app.request("/", from("9.9.9.9, 1.1.1.1"))).status).toBe(429);
  });
});
