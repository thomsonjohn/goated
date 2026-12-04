import { IgdbError } from "./errors";
import type { TokenProvider } from "./token";

const IGDB_URL = "https://api.igdb.com/v4";

interface IgdbClientOptions {
  clientId: string;
  tokens: TokenProvider;
  fetch?: typeof fetch;
  minGapMs?: number; // Gap between requests. IGDB allows 4 per second, so 260ms leaves a little room
}

function createThrottle(minGapMs: number) {
  let nextSlot = 0;
  return async function waitForSlot() {
    const now = Date.now();
    const slot = Math.max(now, nextSlot);
    nextSlot = slot + minGapMs;
    if (slot > now) {
      await new Promise((resolve) => setTimeout(resolve, slot - now));
    }
  };
}

export function createIgdbClient(options: IgdbClientOptions) {
  const fetchFn = options.fetch ?? fetch;
  const waitForSlot = createThrottle(options.minGapMs ?? 260);

  async function send(endpoint: string, body: string): Promise<Response> {
    await waitForSlot();
    const token = await options.tokens.getToken();
    try {
      return await fetchFn(`${IGDB_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Client-ID": options.clientId,
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body,
        signal: AbortSignal.timeout(8_000),
      });
    } catch (err) {
      throw new IgdbError(0, `IGDB request failed: ${String(err)}`);
    }
  }

  return {
    async query(endpoint: string, body: string): Promise<unknown> {
      let res = await send(endpoint, body);
      if (res.status === 401) {
        options.tokens.invalidate();
        res = await send(endpoint, body);
      }
      if (!res.ok) {
        const detail = await res.text();
        throw new IgdbError(
          res.status,
          `IGDB /${endpoint} failed with ${res.status}: ${detail}`,
        );
      }
      return res.json();
    },
  };
}

export type IgdbClient = ReturnType<typeof createIgdbClient>;
