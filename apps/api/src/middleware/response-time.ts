import { createMiddleware } from "hono/factory";

export const responseTime = createMiddleware(async (c, next) => {
  const start = performance.now();
  await next();
  const ms = performance.now() - start;
  c.res.headers.set("X-Response-Time", `${ms.toFixed(1)}ms`);
});
