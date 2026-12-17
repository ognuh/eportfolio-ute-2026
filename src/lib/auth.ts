import "server-only";
import { cache } from "react";
import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import type { UserRole } from "@/types/portfolio";
import { isStrictProductionRuntime } from "@/lib/security";
import { isSessionJtiRevoked, revokeSessionJti } from "@/lib/revocation";

export const HOST_SESSION_COOKIE_NAME = "__Host-eportfolio_session";
export const LOCAL_SESSION_COOKIE_NAME = "eportfolio_session";
export const JWT_ISSUER = "eportfolio-ute-2026";
export const JWT_AUDIENCE = "eportfolio-session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionUser {
  userId: string;
  email: string;
  fullName: string;
  title: string;
  role: UserRole;
}

interface VerifiedSessionMeta {
  user: SessionUser;
  jti: string;
  expMs: number;
}

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (isStrictProductionRuntime()) {
    if (!secret || secret.length < 32) {
      throw new Error(
        "Missing or weak JWT_SECRET in production environment (minimum 32 characters required)."
      );
    }
    return new TextEncoder().encode(secret);
  }
  const devFallback =
    secret || "eportfolio-ute-2026-dev-only-jwt-secret-change-in-production";
  return new TextEncoder().encode(devFallback);
}

async function isHttpsRequestContext(): Promise<boolean> {
  if (process.env.VERCEL === "1") {
    return true;
  }
  try {
    const hdrs = await headers();
    const proto = (hdrs.get("x-forwarded-proto") || "").split(",")[0]?.trim().toLowerCase();
    if (proto === "https") return true;
    if (proto === "http") return false;
  } catch {
    // Fallback outside request context
  }
  return false;
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  const jti = crypto.randomUUID();
  return new SignJWT({
    userId: user.userId,
    email: user.email,
    fullName: user.fullName,
    title: user.title,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecretBytes());
}

async function verifySessionTokenWithMeta(
  token: string
): Promise<VerifiedSessionMeta | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.jti !== "string" ||
      payload.jti.length < 16 ||
      (payload.role !== "ADMIN" && payload.role !== "VERIFIER")
    ) {
      return null;
    }
    const revoked = await isSessionJtiRevoked(payload.jti);
    if (revoked) {
      return null;
    }
    const expMs =
      typeof payload.exp === "number"
        ? payload.exp * 1000
        : Date.now() + SESSION_TTL_SECONDS * 1000;

    return {
      user: {
        userId: payload.userId,
        email: payload.email,
        fullName: String(payload.fullName || ""),
        title: String(payload.title || ""),
        role: payload.role,
      },
      jti: payload.jti,
      expMs,
    };
  } catch {
    return null;
  }
}

export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  const verified = await verifySessionTokenWithMeta(token);
  return verified ? verified.user : null;
}

export async function getCurrentSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const isHttps = await isHttpsRequestContext();
  const cookieName = isHttps
    ? HOST_SESSION_COOKIE_NAME
    : LOCAL_SESSION_COOKIE_NAME;
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export const getCachedCurrentSession = cache(getCurrentSession);

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await signSessionToken(user);
  const cookieStore = await cookies();
  const isHttps = await isHttpsRequestContext();
  const cookieName = isHttps
    ? HOST_SESSION_COOKIE_NAME
    : LOCAL_SESSION_COOKIE_NAME;

  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const isHttps = await isHttpsRequestContext();
  if (isHttps) {
    cookieStore.set(HOST_SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 0,
    });
  }
  cookieStore.set(LOCAL_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const isHttps = await isHttpsRequestContext();
  const cookieName = isHttps
    ? HOST_SESSION_COOKIE_NAME
    : LOCAL_SESSION_COOKIE_NAME;
  const token = cookieStore.get(cookieName)?.value;

  if (token) {
    const verified = await verifySessionTokenWithMeta(token);
    if (verified) {
      await revokeSessionJti(verified.jti, verified.expMs);
    }
  }

  await clearSessionCookie();
}
