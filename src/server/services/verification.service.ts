import {
  canonicalPayloadForAchievement,
  canonicalPayloadForActivity,
  canonicalPayloadForProject,
  computeCanonicalHash,
  signDigestEd25519,
  verifyEd25519Proof,
} from "@/lib/crypto-core";
import type { SessionUser } from "@/lib/auth";
import type {
  AchievementRecord,
  ActivityRecord,
  PortfolioSnapshot,
  ProfileRecord,
  ProjectRecord,
  VerificationRecord,
} from "@/types/portfolio";
import { getPortfolioRepository, type PortfolioRepository } from "@/server/adapters";
import { appendAudit } from "./audit.service";
import { getPortfolioSnapshot, getPublicPortfolioSnapshot } from "./portfolio.service";

export interface VerificationInspectionResult {
  verification: VerificationRecord;
  targetData: ProjectRecord | AchievementRecord | ActivityRecord | null;
  canonicalPayload: Record<string, unknown> | null;
  profile: ProfileRecord;
  integrityState: "VALID" | "TAMPERED" | "PENDING" | "REJECTED" | "UNVERIFIED";
  hashMatches: boolean;
  signatureValid: boolean;
  recomputedHash: string;
}

export function evaluateVerificationOnSnapshot(
  snapshot: PortfolioSnapshot,
  verifyCode: string
): VerificationInspectionResult | null {
  const verification = snapshot.verifications.find(
    (v) => v.verifyCode.toUpperCase() === verifyCode.trim().toUpperCase()
  );
  if (!verification) return null;

  let targetData: ProjectRecord | AchievementRecord | ActivityRecord | null = null;
  let canonicalPayload: Record<string, unknown> | null = null;
  let liveHash = verification.payloadHash;

  if (verification.targetType === "PROJECT") {
    const item = snapshot.projects.find((p) => p.id === verification.targetId) || null;
    targetData = item;
    if (item) {
      canonicalPayload = canonicalPayloadForProject(item);
      liveHash = computeCanonicalHash(canonicalPayload);
    }
  } else if (verification.targetType === "ACHIEVEMENT") {
    const item = snapshot.achievements.find((a) => a.id === verification.targetId) || null;
    targetData = item;
    if (item) {
      canonicalPayload = canonicalPayloadForAchievement(item);
      liveHash = computeCanonicalHash(canonicalPayload);
    }
  } else if (verification.targetType === "ACTIVITY") {
    const item = snapshot.activities.find((a) => a.id === verification.targetId) || null;
    targetData = item;
    if (item) {
      canonicalPayload = canonicalPayloadForActivity(item);
      liveHash = computeCanonicalHash(canonicalPayload);
    }
  }

  const check = verifyEd25519Proof(verification, liveHash);
  return {
    verification,
    targetData,
    canonicalPayload,
    profile: snapshot.profile,
    ...check,
  };
}

export async function decideVerification(
  verifyCode: string,
  decision: "VERIFIED" | "REJECTED",
  note: string,
  verifier: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<VerificationRecord> {
  const snapshot = await repo.getSnapshot();
  const ver = snapshot.verifications.find((v) => v.verifyCode === verifyCode);
  if (!ver) {
    throw new Error("Không tìm thấy mã xác thực này.");
  }

  let liveHash = ver.payloadHash;
  if (ver.targetType === "PROJECT") {
    const item = snapshot.projects.find((p) => p.id === ver.targetId);
    if (item) liveHash = computeCanonicalHash(canonicalPayloadForProject(item));
  } else if (ver.targetType === "ACHIEVEMENT") {
    const item = snapshot.achievements.find((a) => a.id === ver.targetId);
    if (item) liveHash = computeCanonicalHash(canonicalPayloadForAchievement(item));
  } else if (ver.targetType === "ACTIVITY") {
    const item = snapshot.activities.find((a) => a.id === ver.targetId);
    if (item) liveHash = computeCanonicalHash(canonicalPayloadForActivity(item));
  }

  const nowIso = new Date().toISOString();
  const signed =
    decision === "VERIFIED"
      ? signDigestEd25519(liveHash, verifyCode, verifier.fullName, nowIso)
      : null;

  const updated = await repo.applyVerificationDecision({
    verifyCode,
    targetType: ver.targetType,
    targetId: ver.targetId,
    decision,
    payloadHash: liveHash,
    signature: signed?.signature || null,
    publicKeyId: signed?.publicKeyId || null,
    verifierId: verifier.userId,
    verifierName: verifier.fullName,
    verifierTitle: verifier.title,
    note: note || (decision === "VERIFIED" ? "Đã xác thực hợp lệ." : "Từ chối xác thực."),
    verifiedAtIso: decision === "VERIFIED" ? nowIso : null,
    updatedAtIso: nowIso,
  });

  await appendAudit(
    verifier,
    decision === "VERIFIED" ? "EVIDENCE_SIGNED" : "EVIDENCE_REJECTED",
    verifyCode,
    decision === "VERIFIED"
      ? `Ký số Ed25519 hợp lệ cho ${ver.targetTitle} (SHA-256 ${liveHash.slice(0, 12)}...).`
      : `Từ chối xác thực ${ver.targetTitle}: ${note}`,
    repo
  );

  return updated;
}

export async function inspectVerificationByCode(verifyCode: string) {
  const snapshot = await getPortfolioSnapshot();
  return evaluateVerificationOnSnapshot(snapshot, verifyCode);
}

export async function inspectPublicVerificationByCode(verifyCode: string) {
  const snapshot = await getPublicPortfolioSnapshot();
  return evaluateVerificationOnSnapshot(snapshot, verifyCode);
}
