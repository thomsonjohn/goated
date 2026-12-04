import { describe, expect, it } from "vitest";
import { createTokenProvider } from "./token";

function fakeTwitch() {
  let calls = 0;
  const fetchFn: typeof fetch = async () => {
    calls += 1;
    return Response.json({
      access_token: `token-${calls}`,
      expires_in: 3600,
      token_type: "bearer",
    });
  };
  return { fetchFn, calls: () => calls };
}

describe("Twitch token provider", () => {
  it("reuses a token until it is close to expiring", async () => {
    let time = 0;
    const twitch = fakeTwitch();
    const tokens = createTokenProvider({
      clientId: "id",
      clientSecret: "secret",
      fetch: twitch.fetchFn,
      now: () => time,
    });

    expect(await tokens.getToken()).toBe("token-1");
    time = 30 * 60 * 1000;
    expect(await tokens.getToken()).toBe("token-1");
    time = 58 * 60 * 1000;
    expect(await tokens.getToken()).toBe("token-2");
    expect(twitch.calls()).toBe(2);
  });

  it("makes one request when many callers ask at once", async () => {
    const twitch = fakeTwitch();
    const tokens = createTokenProvider({
      clientId: "id",
      clientSecret: "secret",
      fetch: twitch.fetchFn,
    });

    const results = await Promise.all([
      tokens.getToken(),
      tokens.getToken(),
      tokens.getToken(),
    ]);

    expect(results).toEqual(["token-1", "token-1", "token-1"]);
    expect(twitch.calls()).toBe(1);
  });

  it("fetches a new token after invalidate", async () => {
    const twitch = fakeTwitch();
    const tokens = createTokenProvider({
      clientId: "id",
      clientSecret: "secret",
      fetch: twitch.fetchFn,
    });

    await tokens.getToken();
    tokens.invalidate();
    expect(await tokens.getToken()).toBe("token-2");
  });
});
