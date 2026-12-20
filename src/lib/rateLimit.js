/**
 * Small in-memory fixed-window rate limiter for sensitive endpoints
 * (login, registration, claim submission). On a multi-instance deployment
 * swap this for a shared store such as Redis.
 */
const buckets = globalThis._wwRateLimit || (globalThis._wwRateLimit = new Map());

export function checkRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
