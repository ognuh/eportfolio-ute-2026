import "server-only";
import fs from "fs";
import path from "path";
import { getPrisma, isPostgresConfigured } from "@/lib/prisma";

const LOCAL_REVOKED_PATH = path.join(
  process.cwd(),
  ".data",
  "revoked-tokens.json"
);
const TMP_REVOKED_PATH = path.join("/tmp", ".eportfolio-revoked.json");

const globalForRevocation = globalThis as unknown as {
  revokedTokens?: Map<string, number>;
};

function getMemoryRevokedMap(): Map<string, number> {
  if (!globalForRevocation.revokedTokens) {
    globalForRevocation.revokedTokens = new Map<string, number>();
  }
  return globalForRevocation.revokedTokens;
}

function resolveWritableRevokedPath(): string {
  try {
    const dir = path.dirname(LOCAL_REVOKED_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return LOCAL_REVOKED_PATH;
  } catch {
    return TMP_REVOKED_PATH;
  }
}

function loadLocalRevokedIntoMemory(): Map<string, number> {
  const map = getMemoryRevokedMap();
  const now = Date.now();
  try {
    const target = resolveWritableRevokedPath();
    if (fs.existsSync(target)) {
      const parsed = JSON.parse(
        fs.readFileSync(target, "utf8")
      ) as Record<string, number>;
      for (const [jti, exp] of Object.entries(parsed)) {
        if (typeof exp === "number" && exp > now) {
          map.set(jti, exp);
        }
      }
    }
  } catch {
    // Keep in-memory revocation map if file read fails
  }
  for (const [jti, exp] of map.entries()) {
    if (exp <= now) map.delete(jti);
  }
  return map;
}

function persistLocalRevoked(map: Map<string, number>): void {
  const now = Date.now();
  const cleanObj: Record<string, number> = {};
  for (const [jti, exp] of map.entries()) {
    if (exp > now) {
      cleanObj[jti] = exp;
    } else {
      map.delete(jti);
    }
  }
  try {
    const target = resolveWritableRevokedPath();
    fs.writeFileSync(target, JSON.stringify(cleanObj, null, 2), "utf8");
  } catch {
    // Keep in-memory if filesystem is read-only
  }
}

export async function revokeSessionJti(
  jti: string,
  expiresAtMs: number
): Promise<void> {
  if (!jti) return;
  const effectiveExp = Math.max(expiresAtMs, Date.now() + 60_000);

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    await prisma.revokedToken.upsert({
      where: { jti },
      update: { expiresAt: new Date(effectiveExp) },
      create: { jti, expiresAt: new Date(effectiveExp) },
    });
    // Opportunistic cleanup of expired tokens
    await prisma.revokedToken
      .deleteMany({ where: { expiresAt: { lt: new Date() } } })
      .catch(() => undefined);
    return;
  }

  const map = loadLocalRevokedIntoMemory();
  map.set(jti, effectiveExp);
  persistLocalRevoked(map);
}

export async function isSessionJtiRevoked(jti: string): Promise<boolean> {
  if (!jti) return true;

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const record = await prisma.revokedToken.findUnique({ where: { jti } });
    if (!record) return false;
    if (record.expiresAt.getTime() < Date.now()) {
      await prisma.revokedToken.delete({ where: { jti } }).catch(() => undefined);
      return false;
    }
    return true;
  }

  const map = loadLocalRevokedIntoMemory();
  const exp = map.get(jti);
  if (!exp) return false;
  if (exp <= Date.now()) {
    map.delete(jti);
    persistLocalRevoked(map);
    return false;
  }
  return true;
}
