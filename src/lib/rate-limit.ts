interface RateLimitWindow {
  count: number;
  reset: number;
}

const stores = new Map<string, RateLimitWindow>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 25;

export const rateLimiter = {
  check(key: string): boolean {
    const now = Date.now();
    const entry = stores.get(key);

    if (!entry || now >= entry.reset) {
      stores.set(key, { count: 1, reset: now + WINDOW_MS });
      return true;
    }

    if (entry.count >= MAX_REQUESTS) {
      return false;
    }

    entry.count += 1;
    return true;
  },
};
