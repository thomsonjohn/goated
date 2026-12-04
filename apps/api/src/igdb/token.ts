import { z } from "zod";
import { IgdbError } from "./errors";

const TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const REFRESH_MARGIN_MS = 5 * 60 * 1000;

const TokenResponseSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
});

export interface TokenProvider {
  getToken(): Promise<string>;
  invalidate(): void;
}

interface TokenProviderOptions {
  clientId: string;
  clientSecret: string;
  fetch?: typeof fetch;
  now?: () => number;
}

export function createTokenProvider(
  options: TokenProviderOptions,
): TokenProvider {
  const fetchFn = options.fetch ?? fetch;
  const now = options.now ?? Date.now;
  let cached: { token: string; expiresAt: number } | null = null;
  let pending: Promise<string> | null = null;

  async function requestToken(): Promise<string> {
    const res = await fetchFn(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({
        client_id: options.clientId,
        client_secret: options.clientSecret,
        grant_type: "client_credentials",
      }),
    });
    if (!res.ok) {
      throw new IgdbError(
        res.status,
        `Twitch token request failed with ${res.status}`,
      );
    }
    const data = TokenResponseSchema.parse(await res.json());
    cached = {
      token: data.access_token,
      expiresAt: now() + data.expires_in * 1000,
    };
    return data.access_token;
  }

  return {
    async getToken() {
      if (cached && now() < cached.expiresAt - REFRESH_MARGIN_MS) {
        return cached.token;
      }
      pending ??= requestToken().finally(() => {
        pending = null;
      });
      return pending;
    },
    invalidate() {
      cached = null;
    },
  };
}
