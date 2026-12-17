import "server-only";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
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

export function getClientIp(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return "unknown";
}

function buildAllowedOrigins(req: NextRequest): Set<string> {
  const allowed = new Set<string>();
  const rawHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const host = rawHost.split(",")[0]?.trim().toLowerCase() || "";

  if (host) {
    allowed.add(`https://${host}`);
    const isLocalHost =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]");
    if (isLocalHost) {
      allowed.add(`http://${host}`);
    }
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowed.add(new URL(siteUrl).origin.toLowerCase());
    } catch {
      // Ignore malformed env URL
    }
  }

  return allowed;
}

export function verifySameOrigin(
  req: NextRequest,
  opts?: { requireJson?: boolean }
): NextResponse | null {
  if (opts?.requireJson) {
    const contentType = (req.headers.get("content-type") || "")
      .trim()
      .toLowerCase();
    if (!contentType.startsWith("application/json")) {
      return NextResponse.json(
        { error: "Yêu cầu định dạng Content-Type: application/json." },
        { status: 415 }
      );
    }
  }

  const secFetchSite = (req.headers.get("sec-fetch-site") || "")
    .trim()
    .toLowerCase();
  if (secFetchSite === "cross-site") {
    return NextResponse.json(
      { error: "Yêu cầu bị từ chối do sai nguồn gốc (CSRF protection)." },
      { status: 403 }
    );
  }

  const allowedOrigins = buildAllowedOrigins(req);
  const originHeader = req.headers.get("origin")?.trim();

  if (originHeader) {
    if (
      originHeader === "null" ||
      !allowedOrigins.has(originHeader.toLowerCase())
    ) {
      return NextResponse.json(
        { error: "Yêu cầu bị từ chối do sai nguồn gốc (CSRF protection)." },
        { status: 403 }
      );
    }
    return null;
  }

  const refererHeader = req.headers.get("referer")?.trim();
  if (refererHeader) {
    try {
      const refOrigin = new URL(refererHeader).origin.toLowerCase();
      if (allowedOrigins.has(refOrigin)) {
        return null;
      }
    } catch {
      return NextResponse.json(
        { error: "Yêu cầu bị từ chối do Referer không hợp lệ." },
        { status: 403 }
      );
    }
  }

  return NextResponse.json(
    { error: "Thiếu thông tin Origin/Referer hợp lệ cho thao tác thay đổi dữ liệu." },
    { status: 403 }
  );
}

export async function parseJsonBodyWithLimit<T = Record<string, unknown>>(
  req: NextRequest,
  maxBytes = 65536
): Promise<{ data: T; errorResponse: null } | { data: null; errorResponse: NextResponse }> {
  const lenHeader = req.headers.get("content-length");
  if (lenHeader) {
    const parsedLen = Number(lenHeader);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      return {
        data: null,
        errorResponse: NextResponse.json(
          { error: "Kích thước dữ liệu gửi lên vượt quá giới hạn cho phép." },
          { status: 413 }
        ),
      };
    }
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return {
      data: null,
      errorResponse: NextResponse.json(
        { error: "Không thể đọc nội dung yêu cầu." },
        { status: 400 }
      ),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      data: null,
      errorResponse: NextResponse.json(
        { error: "Kích thước dữ liệu gửi lên vượt quá giới hạn cho phép." },
        { status: 413 }
      ),
    };
  }

  try {
    const parsed = JSON.parse(rawText) as T;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        data: null,
        errorResponse: NextResponse.json(
          { error: "Dữ liệu JSON phải là một đối tượng hợp lệ." },
          { status: 400 }
        ),
      };
    }
    return { data: parsed, errorResponse: null };
  } catch {
    return {
      data: null,
      errorResponse: NextResponse.json(
        { error: "Định dạng JSON không hợp lệ." },
        { status: 400 }
      ),
    };
  }
}

function pruneMap(map: Map<string, FailureBucket>, now: number) {
  for (const [key, bucket] of map.entries()) {
    const active = bucket.timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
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
  const active = bucket.timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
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
  if (host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("::ffff:")) {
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
