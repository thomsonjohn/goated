export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Expo swaps process.env.EXPO_PUBLIC_* for its value when it bundles the app,
// so write the name out in full: destructuring or process.env[name] won't work.
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function apiGet<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  if (!API_URL) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not set. Add it to apps/mobile/.env",
    );
  }

  const res = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!res.ok) {
    const body: unknown = await res.json().catch(() => null);
    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message);
  }

  return (await res.json()) as T;
}
