import "server-only";
import { cache } from "react";
import crypto from "crypto";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import {
  canonicalPayloadForAchievement,
  canonicalPayloadForActivity,
  canonicalPayloadForProject,
  computeAuditEntryHash,
  computeCanonicalHash,
} from "@/lib/crypto-core";
import { createSeedBundle } from "@/lib/seed-data";
import { isPostgresConfigured } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";
import type {
  AchievementRecord,
  ActivityRecord,
  EducationRecord,
  EvidenceTargetType,
  PortfolioSnapshot,
  PostRecord,
  ProfileRecord,
  ProjectRecord,
  SkillRecord,
  VerificationStatus,
} from "@/types/portfolio";
import {
  getPortfolioRepository,
  type PortfolioRepository,
  type SiteChromeMeta,
  type StorageHealthResult,
} from "@/server/adapters";
import { appendAudit } from "./audit.service";

function generateVerifyCode(targetType: EvidenceTargetType): string {
  const short = targetType === "PROJECT" ? "PRJ" : targetType === "ACHIEVEMENT" ? "CRT" : "ACT";
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `UTE-${short}-2026-${rand}`;
}

export function invalidatePortfolioCache(verifyCode?: string): void {
  try {
    revalidateTag("portfolio");
    revalidatePath("/");
    revalidatePath("/blueprint");
    revalidatePath("/verify");
    revalidatePath("/cv");
    if (verifyCode) {
      revalidatePath(`/verify/${encodeURIComponent(verifyCode)}`);
    }
  } catch {
    // Safe no-op outside Next.js request/runtime contexts
  }
}

async function getSiteChromeMetaImpl(): Promise<SiteChromeMeta> {
  return getPortfolioRepository().getSiteChromeMeta();
}

export const getSiteChromeMeta = cache(getSiteChromeMetaImpl);

export async function checkStorageHealth(): Promise<StorageHealthResult> {
  return getPortfolioRepository().checkHealth();
}

export async function getPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  return getPortfolioRepository().getSnapshot();
}

export const getCachedPortfolioSnapshot = cache(getPortfolioSnapshot);

const getSharedPublicSnapshot = unstable_cache(
  async () => getPortfolioSnapshot(),
  ["eportfolio-public-snapshot-v1"],
  { tags: ["portfolio"], revalidate: 300 }
);

const getSharedSiteChromeMeta = unstable_cache(
  async () => getSiteChromeMetaImpl(),
  ["eportfolio-site-chrome-v1"],
  { tags: ["portfolio"], revalidate: 300 }
);

export const getPublicPortfolioSnapshot = cache(async (): Promise<PortfolioSnapshot> => {
  if (!isPostgresConfigured()) {
    return getPortfolioSnapshot();
  }
  return getSharedPublicSnapshot();
});

export const getPublicSiteChromeMeta = cache(async (): Promise<SiteChromeMeta> => {
  if (!isPostgresConfigured()) {
    return getSiteChromeMetaImpl();
  }
  return getSharedSiteChromeMeta();
});

export async function updateProfile(
  patch: Partial<Omit<ProfileRecord, "id">>,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<ProfileRecord> {
  const updated = await repo.updateProfile(patch);
  await appendAudit(actor, "PROFILE_UPDATED", "M1 Profile", "Cập nhật thông tin định danh M1.", repo);
  return updated;
}

export async function upsertEducation(
  input: Omit<EducationRecord, "id"> & { id?: string },
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<EducationRecord> {
  const record = await repo.upsertEducation(input);
  await appendAudit(actor, "EDUCATION_SAVED", record.school, "Lưu mục Học vấn M2.", repo);
  return record;
}

export async function deleteEducation(
  id: string,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  await repo.deleteEducation(id);
  await appendAudit(actor, "EDUCATION_DELETED", id, "Xóa mục Học vấn M2.", repo);
}

export async function upsertSkill(
  input: Omit<SkillRecord, "id"> & { id?: string },
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<SkillRecord> {
  const record = await repo.upsertSkill(input);
  await appendAudit(
    actor,
    "SKILL_SAVED",
    record.name,
    `Lưu kỹ năng M3 (Miền ${record.domainCode}).`,
    repo
  );
  return record;
}

export async function deleteSkill(
  id: string,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  await repo.deleteSkill(id);
  await appendAudit(actor, "SKILL_DELETED", id, "Xóa kỹ năng M3.", repo);
}

export async function upsertProject(
  input: Omit<ProjectRecord, "id" | "verifyStatus" | "verifyCode"> & {
    id?: string;
    requestVerification?: boolean;
  },
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<ProjectRecord> {
  const { requestVerification, ...fields } = input;
  const existing = fields.id ? await repo.findProjectById(fields.id) : null;

  let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
  let verifyCode: string | null = existing?.verifyCode || null;

  if (requestVerification) {
    verifyStatus = "PENDING";
    verifyCode = verifyCode || generateVerifyCode("PROJECT");
  }

  const record = await repo.saveProject({
    ...fields,
    id: existing?.id,
    verifyStatus,
    verifyCode,
  });

  if (requestVerification && verifyCode) {
    await repo.upsertPendingVerification({
      verifyCode,
      targetType: "PROJECT",
      targetId: record.id,
      targetTitle: record.titleVi,
      payloadHash: computeCanonicalHash(canonicalPayloadForProject(record)),
      note: "Chủ hồ sơ gửi yêu cầu xác thực dự án.",
    });
  }

  await appendAudit(
    actor,
    existing ? "PROJECT_UPDATED" : "PROJECT_CREATED",
    record.titleVi,
    requestVerification
      ? `Lưu dự án M4 và gửi hàng đợi xác thực (${verifyCode}).`
      : "Lưu dự án M4 (nếu dự án đã xác thực, việc sửa nội dung sẽ khiến trang /verify phát hiện thay đổi).",
    repo
  );
  return record;
}

export async function deleteProject(
  id: string,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  await repo.deleteProject(id);
  await appendAudit(actor, "PROJECT_DELETED", id, "Xóa dự án M4.", repo);
}

export async function upsertAchievement(
  input: Omit<AchievementRecord, "id" | "verifyStatus" | "verifyCode"> & {
    id?: string;
    requestVerification?: boolean;
  },
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<AchievementRecord> {
  const { requestVerification, ...fields } = input;
  const existing = fields.id ? await repo.findAchievementById(fields.id) : null;

  let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
  let verifyCode: string | null = existing?.verifyCode || null;

  if (requestVerification) {
    verifyStatus = "PENDING";
    verifyCode = verifyCode || generateVerifyCode("ACHIEVEMENT");
  }

  const record = await repo.saveAchievement({
    ...fields,
    id: existing?.id,
    verifyStatus,
    verifyCode,
  });

  if (requestVerification && verifyCode) {
    await repo.upsertPendingVerification({
      verifyCode,
      targetType: "ACHIEVEMENT",
      targetId: record.id,
      targetTitle: record.titleVi,
      payloadHash: computeCanonicalHash(canonicalPayloadForAchievement(record)),
      note: "Chủ hồ sơ gửi yêu cầu xác thực chứng chỉ/thành tích.",
    });
  }

  await appendAudit(actor, "ACHIEVEMENT_SAVED", record.titleVi, "Lưu thành tích/chứng chỉ M5.", repo);
  return record;
}

export async function deleteAchievement(
  id: string,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  await repo.deleteAchievement(id);
  await appendAudit(actor, "ACHIEVEMENT_DELETED", id, "Xóa thành tích/chứng chỉ M5.", repo);
}

export async function upsertActivity(
  input: Omit<ActivityRecord, "id" | "verifyStatus" | "verifyCode"> & {
    id?: string;
    requestVerification?: boolean;
  },
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<ActivityRecord> {
  const { requestVerification, ...fields } = input;
  const existing = fields.id ? await repo.findActivityById(fields.id) : null;

  let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
  let verifyCode: string | null = existing?.verifyCode || null;

  if (requestVerification) {
    verifyStatus = "PENDING";
    verifyCode = verifyCode || generateVerifyCode("ACTIVITY");
  }

  const record = await repo.saveActivity({
    ...fields,
    id: existing?.id,
    verifyStatus,
    verifyCode,
  });

  if (requestVerification && verifyCode) {
    await repo.upsertPendingVerification({
      verifyCode,
      targetType: "ACTIVITY",
      targetId: record.id,
      targetTitle: record.titleVi,
      payloadHash: computeCanonicalHash(canonicalPayloadForActivity(record)),
      note: "Chủ hồ sơ gửi yêu cầu xác thực hoạt động M6.",
    });
  }

  await appendAudit(actor, "ACTIVITY_SAVED", record.titleVi, "Lưu hoạt động M6.", repo);
  return record;
}

export async function deleteActivity(
  id: string,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  await repo.deleteActivity(id);
  await appendAudit(actor, "ACTIVITY_DELETED", id, "Xóa hoạt động M6.", repo);
}

export async function upsertPost(
  input: Omit<PostRecord, "id"> & { id?: string },
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<PostRecord> {
  const record = await repo.upsertPost(input);
  await appendAudit(actor, "POST_SAVED", record.titleVi, "Lưu bài viết M7.", repo);
  return record;
}

export async function deletePost(
  id: string,
  actor: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  await repo.deletePost(id);
  await appendAudit(actor, "POST_DELETED", id, "Xóa bài viết M7.", repo);
}

export async function resetDemoDatabase(
  actor?: SessionUser,
  repo: PortfolioRepository = getPortfolioRepository()
): Promise<void> {
  const bundle = createSeedBundle();
  if (!actor) {
    await repo.resetFromSeed(bundle);
    return;
  }

  const resetAtIso = new Date().toISOString();
  const prevHash = bundle.auditLogs[bundle.auditLogs.length - 1]?.entryHash || "GENESIS";
  const detail = "Khôi phục dữ liệu mẫu mặc định cho Ban Giám khảo.";
  const entryHash = computeAuditEntryHash({
    prevHash,
    action: "DEMO_RESET",
    actorRole: actor.role,
    actorName: actor.fullName,
    target: "Toàn bộ CSDL",
    detail,
    createdAtIso: resetAtIso,
  });

  await repo.resetFromSeed(bundle, {
    actorId: actor.userId,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: "DEMO_RESET",
    target: "Toàn bộ CSDL",
    detail,
    prevHash,
    entryHash,
    createdAtIso: resetAtIso,
  });
}
