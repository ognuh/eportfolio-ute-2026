import "server-only";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export {
  isStrictProductionRuntime,
  checkLoginRateLimit,
  recordLoginFailure,
  resetLoginFailures,
  isSafePublicHttpUrl,
} from "./security-core";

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
    {
      error:
        "Thiếu thông tin Origin/Referer hợp lệ cho thao tác thay đổi dữ liệu.",
    },
    { status: 403 }
  );
}

export async function parseJsonBodyWithLimit<T = Record<string, unknown>>(
  req: NextRequest,
  maxBytes = 65536
): Promise<
  { data: T; errorResponse: null } | { data: null; errorResponse: NextResponse }
> {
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
