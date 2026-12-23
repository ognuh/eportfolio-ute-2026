export interface DidPublicKeyJwk {
  kty: string;
  crv: string;
  x: string;
}

export interface HashAvalancheSegment {
  char: string;
  changed: boolean;
}

export interface HashAvalancheDiff {
  changedNibbles: number;
  totalNibbles: number;
  changedBits: number;
  totalBits: number;
  avalanchePercent: number;
  segments: HashAvalancheSegment[];
}

export interface WebCryptoVerifyOutcome {
  supported: boolean;
  valid: boolean | null;
  error?: string;
}

export function stableStringify(value: unknown): string {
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

export async function sha256HexBrowser(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function computeCanonicalHashBrowser(
  payload: Record<string, unknown>
): Promise<string> {
  return sha256HexBrowser(stableStringify(payload));
}

export function base64UrlToBytes(b64url: string): Uint8Array<ArrayBuffer> {
  const normalized = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padLen);
  const binary =
    typeof atob === "function"
      ? atob(padded)
      : Buffer.from(padded, "base64").toString("binary");
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function verifyEd25519WithWebCrypto(params: {
  message: string;
  signatureB64Url: string;
  publicKeyJwk: DidPublicKeyJwk;
}): Promise<WebCryptoVerifyOutcome> {
  if (!globalThis.crypto?.subtle) {
    return { supported: false, valid: null, error: "Web Crypto API unavailable" };
  }
  try {
    const key = await globalThis.crypto.subtle.importKey(
      "jwk",
      {
        kty: params.publicKeyJwk.kty,
        crv: params.publicKeyJwk.crv,
        x: params.publicKeyJwk.x,
        ext: true,
      },
      { name: "Ed25519" },
      false,
      ["verify"]
    );
    const sigBytes = base64UrlToBytes(params.signatureB64Url);
    const msgBytes = new TextEncoder().encode(params.message);
    const valid = await globalThis.crypto.subtle.verify(
      { name: "Ed25519" },
      key,
      sigBytes,
      msgBytes
    );
    return { supported: true, valid };
  } catch (err) {
    return {
      supported: false,
      valid: null,
      error: err instanceof Error ? err.message : "Ed25519 WebCrypto error",
    };
  }
}

const POPCOUNT_4BIT = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];

export function computeHashAvalanche(
  originalHex: string,
  mutatedHex: string
): HashAvalancheDiff {
  const a = originalHex.toLowerCase();
  const b = mutatedHex.toLowerCase();
  const len = Math.max(a.length, b.length, 64);
  const segments: HashAvalancheSegment[] = [];
  let changedNibbles = 0;
  let changedBits = 0;

  for (let i = 0; i < len; i++) {
    const ca = a[i] || "0";
    const cb = b[i] || "0";
    const changed = ca !== cb;
    if (changed) {
      changedNibbles += 1;
      const na = parseInt(ca, 16);
      const nb = parseInt(cb, 16);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) {
        changedBits += POPCOUNT_4BIT[(na ^ nb) & 0xf];
      }
    }
    segments.push({ char: cb, changed });
  }

  const totalBits = len * 4;
  return {
    changedNibbles,
    totalNibbles: len,
    changedBits,
    totalBits,
    avalanchePercent: totalBits > 0 ? Math.round((changedBits / totalBits) * 1000) / 10 : 0,
    segments,
  };
}

export function buildCliVerifyCommand(domainName: string, verifyCode: string): string {
  const safeDomain = domainName.replace(/[^a-zA-Z0-9.-]/g, "");
  const safeCode = verifyCode.replace(/[^a-zA-Z0-9._-]/g, "");
  return `node -e 'const c=require("crypto");(async()=>{const [d,v]=await Promise.all([fetch("https://${safeDomain}/.well-known/did.json").then(r=>r.json()),fetch("https://${safeDomain}/api/verify/${safeCode}").then(r=>r.json())]);const k=c.createPublicKey({key:d.verificationMethod[0].publicKeyJwk,format:"jwk"});const m=[v.verification.verifyCode,v.verification.payloadHash,v.verification.verifierName||"",v.verification.verifiedAt].join("|");const ok=v.verification.signature?c.verify(null,Buffer.from(m),k,Buffer.from(v.verification.signature,"base64url")):false;console.log({code:v.verification.verifyCode,state:v.integrityState,hashMatches:v.hashMatches,ed25519ClientVerified:ok});})();'`;
}

export function buildOfflineProofBundle(params: {
  domainName: string;
  verifyCode: string;
  credentialJsonLd: Record<string, unknown>;
  canonicalPayload: Record<string, unknown> | null;
}) {
  return {
    bundleFormat: "ePortfolio-UTE-2026-OfflineProof/v1",
    exportedAt: new Date().toISOString(),
    didDocumentUrl: `https://${params.domainName}/.well-known/did.json`,
    verificationUrl: `https://${params.domainName}/verify/${encodeURIComponent(params.verifyCode)}`,
    verifiableCredential: params.credentialJsonLd,
    canonicalPayload: params.canonicalPayload,
    independentCliCheck: buildCliVerifyCommand(params.domainName, params.verifyCode),
  };
}

export async function computeJwkThumbprintHex(jwk: DidPublicKeyJwk): Promise<string> {
  return sha256HexBrowser(
    stableStringify({
      crv: jwk.crv,
      kty: jwk.kty,
      x: jwk.x,
    })
  );
}

export interface OfflineCredentialCheckItem {
  verifyCode: string;
  title: string;
  hashMatches: boolean | null;
  signatureValid: boolean | null;
  state: "VALID" | "TAMPERED" | "UNVERIFIED";
  detail: string;
  avalanche?: HashAvalancheDiff | null;
}

export interface OfflineJsonLdVerifyReport {
  ok: boolean;
  kind: "offline-bundle" | "portfolio-passport" | "credential" | "invalid";
  summary: string;
  items: OfflineCredentialCheckItem[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function extractVerifyCodeFromId(idValue: unknown): string {
  if (typeof idValue !== "string") return "";
  const idx = idValue.lastIndexOf("/verify/");
  if (idx === -1) return idValue;
  return decodeURIComponent(idValue.slice(idx + "/verify/".length));
}

async function verifySingleCredentialObject(params: {
  vc: Record<string, unknown>;
  canonicalPayload: Record<string, unknown> | null;
  publicKeyJwk: DidPublicKeyJwk;
}): Promise<OfflineCredentialCheckItem> {
  const subject = asRecord(params.vc.credentialSubject);
  const issuer = asRecord(params.vc.issuer);
  const proof = asRecord(params.vc.proof);

  const verifyCode = extractVerifyCodeFromId(params.vc.id) || "UNKNOWN";
  const title =
    (typeof subject?.evidenceTitle === "string" && subject.evidenceTitle) || verifyCode;
  const declaredHash =
    typeof subject?.payloadSha256 === "string" ? subject.payloadSha256 : "";
  const verifierName = typeof issuer?.name === "string" ? issuer.name : "";
  const verifiedAt =
    (typeof proof?.created === "string" && proof.created) ||
    (typeof params.vc.issuanceDate === "string" ? params.vc.issuanceDate : "");
  const signature = typeof proof?.proofValue === "string" ? proof.proofValue : "";

  let hashMatches: boolean | null = null;
  let avalanche: HashAvalancheDiff | null = null;
  if (params.canonicalPayload && declaredHash) {
    const recomputed = await computeCanonicalHashBrowser(params.canonicalPayload);
    hashMatches = recomputed.toLowerCase() === declaredHash.toLowerCase();
    if (!hashMatches) {
      avalanche = computeHashAvalanche(declaredHash, recomputed);
    }
  }

  if (!signature || !declaredHash || !verifiedAt) {
    return {
      verifyCode,
      title,
      hashMatches,
      signatureValid: null,
      state: "UNVERIFIED",
      detail: "Bản ghi chưa có chữ ký Ed25519 hoàn chỉnh.",
      avalanche,
    };
  }

  const message = `${verifyCode}|${declaredHash}|${verifierName}|${verifiedAt}`;
  const outcome = await verifyEd25519WithWebCrypto({
    message,
    signatureB64Url: signature,
    publicKeyJwk: params.publicKeyJwk,
  });

  if (!outcome.supported) {
    return {
      verifyCode,
      title,
      hashMatches,
      signatureValid: null,
      state: "UNVERIFIED",
      detail: outcome.error || "Trình duyệt chưa hỗ trợ WebCrypto Ed25519.",
      avalanche,
    };
  }

  const sigValid = Boolean(outcome.valid);
  const allGood = sigValid && (hashMatches === null || hashMatches === true);

  let detail = "Chữ ký Ed25519 và mã băm SHA-256 hợp lệ tuyệt đối.";
  if (hashMatches === false) {
    detail = avalanche
      ? `Phát hiện sửa đổi nội dung canonicalPayload: lệch ${avalanche.changedBits}/${avalanche.totalBits} bit SHA-256 (${avalanche.avalanchePercent}%).`
      : "Phát hiện lệch mã băm SHA-256 giữa nội dung và chữ ký.";
  } else if (!sigValid) {
    detail = "Chữ ký số Ed25519 không khớp khóa công khai did:web (tệp đã bị sửa đổi).";
  }

  return {
    verifyCode,
    title,
    hashMatches,
    signatureValid: sigValid,
    state: allGood ? "VALID" : "TAMPERED",
    detail,
    avalanche,
  };
}

export async function verifyOfflineJsonLdDocument(
  rawJsonText: string,
  publicKeyJwk: DidPublicKeyJwk
): Promise<OfflineJsonLdVerifyReport> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    return {
      ok: false,
      kind: "invalid",
      summary: "Tệp JSON-LD không hợp lệ (lỗi cú pháp JSON).",
      items: [],
    };
  }

  const root = asRecord(parsed);
  if (!root) {
    return {
      ok: false,
      kind: "invalid",
      summary: "Cấu trúc gốc của tệp phải là JSON Object.",
      items: [],
    };
  }

  // Case 1: Single Offline Proof Bundle exported from /verify/[code]
  const bundledVc = asRecord(root.verifiableCredential);
  if (bundledVc && asRecord(bundledVc.credentialSubject)) {
    const canonicalPayload = asRecord(root.canonicalPayload);
    const item = await verifySingleCredentialObject({
      vc: bundledVc,
      canonicalPayload,
      publicKeyJwk,
    });
    return {
      ok: item.state === "VALID",
      kind: "offline-bundle",
      summary:
        item.state === "VALID"
          ? `Gói minh chứng ${item.verifyCode} nguyên vẹn 100% (xác minh ngoại tuyến bằng WebCrypto).`
          : `Cảnh báo: Gói minh chứng ${item.verifyCode} có dấu hiệu bị chỉnh sửa (${item.state}).`,
      items: [item],
    };
  }

  // Case 2: Digital Competency Passport exported from /cv
  if (Array.isArray(root.verifiableCredentials)) {
    const items: OfflineCredentialCheckItem[] = [];
    for (const rawEntry of root.verifiableCredentials) {
      const entry = asRecord(rawEntry);
      if (!entry) continue;
      const verifyCode = typeof entry.verifyCode === "string" ? entry.verifyCode : "UNKNOWN";
      const title =
        (typeof entry.targetTitle === "string" && entry.targetTitle) || verifyCode;
      const payloadSha256 =
        typeof entry.payloadSha256 === "string" ? entry.payloadSha256 : "";
      const signature =
        typeof entry.signatureEd25519 === "string" ? entry.signatureEd25519 : "";
      const verifierName = typeof entry.verifierName === "string" ? entry.verifierName : "";
      const verifiedAt = typeof entry.verifiedAt === "string" ? entry.verifiedAt : "";

      if (!signature || !payloadSha256 || !verifiedAt) {
        items.push({
          verifyCode,
          title,
          hashMatches: null,
          signatureValid: null,
          state: "UNVERIFIED",
          detail: "Thiếu chữ ký Ed25519 hoặc thời điểm ký.",
        });
        continue;
      }

      const message = `${verifyCode}|${payloadSha256}|${verifierName}|${verifiedAt}`;
      const outcome = await verifyEd25519WithWebCrypto({
        message,
        signatureB64Url: signature,
        publicKeyJwk,
      });

      if (!outcome.supported) {
        items.push({
          verifyCode,
          title,
          hashMatches: null,
          signatureValid: null,
          state: "UNVERIFIED",
          detail: outcome.error || "WebCrypto Ed25519 unavailable",
        });
        continue;
      }

      const valid = Boolean(outcome.valid);
      items.push({
        verifyCode,
        title,
        hashMatches: null,
        signatureValid: valid,
        state: valid ? "VALID" : "TAMPERED",
        detail: valid
          ? "Chữ ký Ed25519 khớp khóa công khai did:web."
          : "Chữ ký Ed25519 không hợp lệ (đã bị sửa đổi).",
      });
    }

    const validCount = items.filter((i) => i.state === "VALID").length;
    const allValid = items.length > 0 && validCount === items.length;
    return {
      ok: allValid,
      kind: "portfolio-passport",
      summary:
        items.length === 0
          ? "Hộ chiếu không chứa bản ghi chữ ký nào để kiểm chứng."
          : allValid
            ? `Hộ chiếu hợp lệ: ${validCount}/${items.length} chứng thực vượt qua kiểm tra Ed25519.`
            : `Phát hiện bất thường: chỉ ${validCount}/${items.length} chứng thực hợp lệ.`,
      items,
    };
  }

  // Case 3: Standalone W3C VerifiableCredential
  if (asRecord(root.credentialSubject)) {
    const item = await verifySingleCredentialObject({
      vc: root,
      canonicalPayload: null,
      publicKeyJwk,
    });
    return {
      ok: item.state === "VALID",
      kind: "credential",
      summary:
        item.state === "VALID"
          ? `Chứng thực W3C ${item.verifyCode} hợp lệ.`
          : `Chứng thực W3C ${item.verifyCode} không hợp lệ (${item.state}).`,
      items: [item],
    };
  }

  return {
    ok: false,
    kind: "invalid",
    summary:
      "Không nhận diện được định dạng gói chứng thực .jsonld (hỗ trợ OfflineProof/v1, Passport /cv và W3C VerifiableCredential).",
    items: [],
  };
}

