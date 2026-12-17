const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_PAIR_FAILURES = 5;
const MAX_IP_FAILURES = 15;
const MAX_RATE_KEYS = 2000;

interface FailureBucket {
  timestamps: number[];
}

const globalForSecurity = globalThis as unknown as {
  loginFailures?: Map<string, FailureBucket>;
};

function getFailureMap(): Map<string, FailureBucket> {
  if (!globalForSecurity.loginFailures) {
    globalForSecurity.loginFailures = new Map<string, FailureBucket>();
  }
  return globalForSecurity.loginFailures;
}

export function isStrictProductionRuntime(): boolean {
  if (process.env.VERCEL === "1") {
    return true;
  }
  if (process.env.NODE_ENV === "production") {
    return process.env.ALLOW_DEV_FALLBACK_SECRETS !== "true";
  }
  return false;
}

function pruneMap(map: Map<string, FailureBucket>, now: number) {
  for (const [key, bucket] of map.entries()) {
    const active = bucket.timestamps.filter(
      (ts) => now - ts < RATE_LIMIT_WINDOW_MS
    );
    if (active.length === 0) {
      map.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
  if (map.size > MAX_RATE_KEYS) {
    const excess = map.size - MAX_RATE_KEYS;
    let removed = 0;
    for (const key of map.keys()) {
      map.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

function getBucketRetryAfter(
  map: Map<string, FailureBucket>,
  key: string,
  limit: number,
  now: number
): number {
  const bucket = map.get(key);
  if (!bucket) return 0;
  const active = bucket.timestamps.filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  bucket.timestamps = active;
  if (active.length === 0) {
    map.delete(key);
    return 0;
  }
  if (active.length < limit) return 0;
  const oldest = active[0];
  const retryMs = Math.max(1000, RATE_LIMIT_WINDOW_MS - (now - oldest));
  return Math.ceil(retryMs / 1000);
}

export function checkLoginRateLimit(
  ip: string,
  email: string
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const map = getFailureMap();
  pruneMap(map, now);

  const normalizedEmail = email.trim().toLowerCase();
  const ipKey = `ip:${ip}`;
  const pairKey = `pair:${ip}:${normalizedEmail}`;

  const pairRetry = getBucketRetryAfter(map, pairKey, MAX_PAIR_FAILURES, now);
  const ipRetry = getBucketRetryAfter(map, ipKey, MAX_IP_FAILURES, now);
  const retryAfterSeconds = Math.max(pairRetry, ipRetry);

  return {
    allowed: retryAfterSeconds === 0,
    retryAfterSeconds,
  };
}

export function recordLoginFailure(ip: string, email: string): void {
  const now = Date.now();
  const map = getFailureMap();
  pruneMap(map, now);

  const normalizedEmail = email.trim().toLowerCase();
  for (const key of [`ip:${ip}`, `pair:${ip}:${normalizedEmail}`]) {
    const existing = map.get(key);
    if (existing) {
      existing.timestamps.push(now);
    } else {
      map.set(key, { timestamps: [now] });
    }
  }
}

export function resetLoginFailures(ip: string, email: string): void {
  const map = getFailureMap();
  const normalizedEmail = email.trim().toLowerCase();
  map.delete(`pair:${ip}:${normalizedEmail}`);
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }
  if (
    host.startsWith("fe80:") ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("::ffff:")
  ) {
    return true;
  }

  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }

  return false;
}

export function isSafePublicHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    if (isPrivateOrLoopbackHost(parsed.hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
