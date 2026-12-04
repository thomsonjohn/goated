import { createMiddleware } from "hono/factory";

interface RateLimitOptions {
  windowMs: number;
  limit: number;
  now?: () => number;
}

/**
 * Railway's edge appends the caller's address to X-Forwarded-For, so the
 * last entry is the one Railway wrote. Anything earlier came from the caller
 * and can be faked. Locally there's no header, so every request shares a key.
 */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "local";
}

export function rateLimit({
  windowMs,
  limit,
  now = Date.now,
}: RateLimitOptions) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return createMiddleware(async (c, next) => {
    const time = now();
    const key = clientKey(c.req.raw.headers);

    let window = windows.get(key);
    if (!window || window.resetAt <= time) {
      window = { count: 0, resetAt: time + windowMs };
      windows.set(key, window);
    }
    window.count += 1;

    const secondsToReset = Math.ceil((window.resetAt - time) / 1000);
    c.header("RateLimit-Limit", String(limit));
    c.header("RateLimit-Remaining", String(Math.max(0, limit - window.count)));
    c.header("RateLimit-Reset", String(secondsToReset));

    if (window.count > limit) {
      c.header("Retry-After", String(secondsToReset));
      return c.json(
        { error: "Too many requests. Try again in a moment." },
        429,
      );
    }

    if (windows.size > 10_000) {
      for (const [k, w] of windows) {
        if (w.resetAt <= time) windows.delete(k);
      }
    }

    await next();
  });
}
