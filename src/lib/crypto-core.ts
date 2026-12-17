import crypto from "crypto";
import type {
  AchievementRecord,
  ActivityRecord,
  ProjectRecord,
  VerificationRecord,
} from "@/types/portfolio";

if (typeof window !== "undefined") {
  throw new Error("crypto-core is a server-only module and cannot run in the browser.");
}

interface KeyPairBundle {
  privateKey: crypto.KeyObject;
  publicKey: crypto.KeyObject;
  publicKeyJwk: crypto.JsonWebKey;
  keyFingerprint: string;
}

let cachedKeyPair: KeyPairBundle | null = null;

function isStrictCryptoProduction(): boolean {
  if (process.env.VERCEL === "1") {
    return true;
  }
  if (process.env.NODE_ENV === "production") {
    return process.env.ALLOW_DEV_FALLBACK_SECRETS !== "true";
  }
  return false;
}

function buildDeterministicDevEd25519(): KeyPairBundle {
  // Local dev fallback only when ALLOW_DEV_FALLBACK_SECRETS=true or NODE_ENV !== production.
  const seedMaterial =
    process.env.JWT_SECRET?.trim() || "eportfolio-ute-2026-local-dev-ed25519-seed";
  const seed32 = crypto.createHash("sha256").update(seedMaterial).digest();

  const pkcs8Prefix = Buffer.from("302e020100300506032b657004220420", "hex");
  const pkcs8Der = Buffer.concat([pkcs8Prefix, seed32]);
  const privateKey = crypto.createPrivateKey({
    key: pkcs8Der,
    format: "der",
    type: "pkcs8",
  });
  const publicKey = crypto.createPublicKey(privateKey);
  const publicKeyJwk = publicKey.export({ format: "jwk" });
  const spkiDer = publicKey.export({ format: "der", type: "spki" });
  const keyFingerprint = crypto
    .createHash("sha256")
    .update(spkiDer)
    .digest("hex")
    .slice(0, 16);

  return { privateKey, publicKey, publicKeyJwk, keyFingerprint };
}

export function getEd25519KeyPair(): KeyPairBundle {
  if (cachedKeyPair) return cachedKeyPair;

  const privB64 = process.env.ED25519_PRIVATE_KEY_B64?.trim();
  const pubB64 = process.env.ED25519_PUBLIC_KEY_B64?.trim();

  if (privB64 && pubB64) {
    const privateKey = crypto.createPrivateKey(
      Buffer.from(privB64, "base64").toString("utf8")
    );
    const publicKey = crypto.createPublicKey(
      Buffer.from(pubB64, "base64").toString("utf8")
    );
    const publicKeyJwk = publicKey.export({ format: "jwk" });
    const spkiDer = publicKey.export({ format: "der", type: "spki" });
    const keyFingerprint = crypto
      .createHash("sha256")
      .update(spkiDer)
      .digest("hex")
      .slice(0, 16);
    cachedKeyPair = { privateKey, publicKey, publicKeyJwk, keyFingerprint };
    return cachedKeyPair;
  }

  if (isStrictCryptoProduction()) {
    throw new Error(
      "Missing ED25519_PRIVATE_KEY_B64 or ED25519_PUBLIC_KEY_B64 in production environment."
    );
  }

  cachedKeyPair = buildDeterministicDevEd25519();
  return cachedKeyPair;
}

export function getDomainName(): string {
  return process.env.NEXT_PUBLIC_DOMAIN_NAME?.trim() || "phamhung08.id.vn";
}

export function getDidWebId(domainName?: string): string {
  const domain = (domainName || getDomainName())
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  return `did:web:${domain}`;
}

export function getVerificationMethodId(domainName?: string): string {
  const did = getDidWebId(domainName);
  const { keyFingerprint } = getEd25519KeyPair();
  return `${did}#key-${keyFingerprint}`;
}

export function buildDidDocument(domainName?: string) {
  const domain = (domainName || getDomainName())
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  const did = getDidWebId(domain);
  const { publicKeyJwk, keyFingerprint } = getEd25519KeyPair();
  const keyId = `${did}#key-${keyFingerprint}`;

  return {
    "@context": [
      "https://www.w3.org/ns/did/v1",
      "https://w3id.org/security/suites/jws-2020/v1",
    ],
    id: did,
    alsoKnownAs: [`https://${domain}`],
    verificationMethod: [
      {
        id: keyId,
        type: "JsonWebKey2020",
        controller: did,
        publicKeyJwk: {
          kty: publicKeyJwk.kty,
          crv: publicKeyJwk.crv,
          x: publicKeyJwk.x,
        },
      },
    ],
    authentication: [keyId],
    assertionMethod: [keyId],
    service: [
      {
        id: `${did}#eportfolio`,
        type: "VerifiableEPortfolioService",
        serviceEndpoint: `https://${domain}/verify`,
      },
    ],
  };
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`)
    .join(",")}}`;
}

export function computeCanonicalHash(payload: Record<string, unknown>): string {
  const canonical = stableStringify(payload);
  return crypto.createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function computeAuditEntryHash(input: {
  prevHash: string;
  action: string;
  actorRole: string;
  actorName: string;
  target: string;
  detail: string;
  createdAtIso: string;
}): string {
  return computeCanonicalHash({
    prevHash: input.prevHash,
    action: input.action,
    actorRole: input.actorRole,
    actorName: input.actorName,
    target: input.target,
    detail: input.detail,
    createdAtIso: input.createdAtIso,
  });
}

export function canonicalPayloadForProject(
  p: ProjectRecord
): Record<string, unknown> {
  return {
    type: "PROJECT",
    id: p.id,
    slug: p.slug,
    titleVi: p.titleVi,
    period: p.period,
    problemVi: p.problemVi,
    roleVi: p.roleVi,
    tools: [...p.tools].sort(),
    resultVi: p.resultVi,
    repoUrl: p.repoUrl || "",
    evidenceUrl: p.evidenceUrl || "",
  };
}

export function canonicalPayloadForAchievement(
  a: AchievementRecord
): Record<string, unknown> {
  return {
    type: "ACHIEVEMENT",
    id: a.id,
    titleVi: a.titleVi,
    issuer: a.issuer,
    issuedDate: a.issuedDate,
    credentialUrl: a.credentialUrl || "",
    fileHash: a.fileHash || "",
    descriptionVi: a.descriptionVi,
  };
}

export function canonicalPayloadForActivity(
  act: ActivityRecord
): Record<string, unknown> {
  return {
    type: "ACTIVITY",
    id: act.id,
    year: act.year,
    category: act.category,
    titleVi: act.titleVi,
    organization: act.organization,
    roleVi: act.roleVi,
    summaryVi: act.summaryVi,
    evidenceUrl: act.evidenceUrl || "",
  };
}

export function signDigestEd25519(
  payloadHash: string,
  verifyCode: string,
  verifierName: string,
  verifiedAtIso: string
): { signature: string; publicKeyId: string } {
  const { privateKey } = getEd25519KeyPair();
  const message = `${verifyCode}|${payloadHash}|${verifierName}|${verifiedAtIso}`;
  const sigBuf = crypto.sign(null, Buffer.from(message, "utf8"), privateKey);
  return {
    signature: sigBuf.toString("base64url"),
    publicKeyId: getVerificationMethodId(),
  };
}

export function verifyEd25519Proof(
  verification: VerificationRecord,
  livePayloadHash: string
): {
  integrityState: "VALID" | "TAMPERED" | "PENDING" | "REJECTED" | "UNVERIFIED";
  hashMatches: boolean;
  signatureValid: boolean;
  recomputedHash: string;
} {
  if (verification.status === "PENDING") {
    return {
      integrityState: "PENDING",
      hashMatches: verification.payloadHash === livePayloadHash,
      signatureValid: false,
      recomputedHash: livePayloadHash,
    };
  }
  if (verification.status === "REJECTED") {
    return {
      integrityState: "REJECTED",
      hashMatches: verification.payloadHash === livePayloadHash,
      signatureValid: false,
      recomputedHash: livePayloadHash,
    };
  }
  if (
    verification.status !== "VERIFIED" ||
    !verification.signature ||
    !verification.verifiedAt
  ) {
    return {
      integrityState: "UNVERIFIED",
      hashMatches: false,
      signatureValid: false,
      recomputedHash: livePayloadHash,
    };
  }

  const hashMatches = verification.payloadHash === livePayloadHash;
  const { publicKey } = getEd25519KeyPair();
  const message = `${verification.verifyCode}|${verification.payloadHash}|${verification.verifierName || ""}|${verification.verifiedAt}`;

  let signatureValid = false;
  try {
    signatureValid = crypto.verify(
      null,
      Buffer.from(message, "utf8"),
      publicKey,
      Buffer.from(verification.signature, "base64url")
    );
  } catch {
    signatureValid = false;
  }

  return {
    integrityState: hashMatches && signatureValid ? "VALID" : "TAMPERED",
    hashMatches,
    signatureValid,
    recomputedHash: livePayloadHash,
  };
}

export function buildVerifiableCredentialJsonLd(
  verification: VerificationRecord,
  ownerName: string,
  domainName?: string
) {
  const did = getDidWebId(domainName);
  return {
    "@context": [
      "https://www.w3.org/2018/credentials/v1",
      "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
    ],
    id: `https://${domainName || getDomainName()}/verify/${verification.verifyCode}`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: {
      id: did,
      name: verification.verifierName || "Ban Xac Thuc e-Portfolio UTE",
      role: verification.verifierTitle || "Verifier",
    },
    issuanceDate: verification.verifiedAt || verification.createdAt,
    credentialSubject: {
      id: did,
      holderName: ownerName,
      evidenceType: verification.targetType,
      evidenceTitle: verification.targetTitle,
      payloadSha256: verification.payloadHash,
      verificationNote: verification.note || "",
    },
    proof: verification.signature
      ? {
          type: "Ed25519Signature2020",
          created: verification.verifiedAt,
          verificationMethod:
            verification.publicKeyId || getVerificationMethodId(domainName),
          proofPurpose: "assertionMethod",
          proofValue: verification.signature,
        }
      : null,
  };
}
