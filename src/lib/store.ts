import "server-only";
import { cache } from "react";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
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
  UserRecord,
  VerificationRecord,
  VerificationStatus,
} from "@/types/portfolio";
import { createSeedBundle, type SeedBundle } from "@/lib/seed-data";
import { getPrisma, isPostgresConfigured } from "@/lib/prisma";
import {
  canonicalPayloadForAchievement,
  canonicalPayloadForActivity,
  canonicalPayloadForProject,
  computeAuditEntryHash,
  computeCanonicalHash,
  signDigestEd25519,
  verifyEd25519Proof,
} from "@/lib/crypto";
import type { SessionUser } from "@/lib/auth";

const DUMMY_BCRYPT_HASH = bcrypt.hashSync("dummy-timing-shield-ute-2026", 10);

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "eportfolio-dev.json");
const TMP_STORE_PATH = path.join("/tmp", ".eportfolio-dev.json");
let memoryStore: SeedBundle | null = null;

function resolveWritableStorePath(): string {
  try {
    const dir = path.dirname(LOCAL_STORE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return LOCAL_STORE_PATH;
  } catch {
    return TMP_STORE_PATH;
  }
}

function ensureLocalStore(): SeedBundle {
  if (memoryStore) return memoryStore;
  const targetPath = resolveWritableStorePath();
  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(targetPath)) {
      const seed = createSeedBundle();
      fs.writeFileSync(targetPath, JSON.stringify(seed, null, 2), "utf8");
      memoryStore = seed;
      return seed;
    }
    const raw = fs.readFileSync(targetPath, "utf8");
    memoryStore = JSON.parse(raw) as SeedBundle;
    return memoryStore;
  } catch {
    memoryStore = createSeedBundle();
    return memoryStore;
  }
}

function saveLocalStore(data: SeedBundle): void {
  memoryStore = data;
  const targetPath = resolveWritableStorePath();
  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(targetPath, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Keep in memory if filesystem is read-only
  }
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString("hex")}`;
}

function generateVerifyCode(targetType: EvidenceTargetType): string {
  const short = targetType === "PROJECT" ? "PRJ" : targetType === "ACHIEVEMENT" ? "CRT" : "ACT";
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `UTE-${short}-2026-${rand}`;
}

export interface SiteChromeMeta {
  fullName: string;
  domainName: string;
  storageEngine: "postgresql" | "local-dev-json";
}

async function getSiteChromeMetaImpl(): Promise<SiteChromeMeta> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    let profile = await prisma.profile.findUnique({
      where: { id: "primary" },
      select: { fullName: true, domainName: true },
    });
    if (!profile) {
      await resetDemoDatabase();
      profile = await prisma.profile.findUnique({
        where: { id: "primary" },
        select: { fullName: true, domainName: true },
      });
    }
    return {
      fullName: profile?.fullName || "Phạm Nguyễn Hưng",
      domainName: profile?.domainName || "phamhung08.id.vn",
      storageEngine: "postgresql",
    };
  }

  const data = ensureLocalStore();
  return {
    fullName: data.profile.fullName,
    domainName: data.profile.domainName,
    storageEngine: "local-dev-json",
  };
}

export const getSiteChromeMeta = cache(getSiteChromeMetaImpl);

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

export async function checkStorageHealth(): Promise<{
  storageEngine: "postgresql" | "local-dev-json";
  postgresConfigured: boolean;
  domain: string;
}> {
  const configured = isPostgresConfigured();
  if (configured) {
    const prisma = getPrisma();
    let profile = await prisma.profile.findUnique({
      where: { id: "primary" },
      select: { domainName: true },
    });
    if (!profile) {
      await resetDemoDatabase();
      profile = await prisma.profile.findUnique({
        where: { id: "primary" },
        select: { domainName: true },
      });
    }
    return {
      storageEngine: "postgresql",
      postgresConfigured: true,
      domain: profile?.domainName || "phamhung08.id.vn",
    };
  }
  const data = ensureLocalStore();
  return {
    storageEngine: "local-dev-json",
    postgresConfigured: false,
    domain: data.profile.domainName,
  };
}

export async function getPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    let profile = await prisma.profile.findUnique({ where: { id: "primary" } });
    if (!profile) {
      await resetDemoDatabase();
      profile = await prisma.profile.findUnique({ where: { id: "primary" } });
    }
    const [educations, skills, projects, achievements, activities, posts, verifications, auditLogs] =
      await Promise.all([
        prisma.education.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.skill.findMany({ orderBy: [{ domainCode: "asc" }, { sortOrder: "asc" }] }),
        prisma.project.findMany({ orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
        prisma.achievement.findMany({ orderBy: { issuedDate: "desc" } }),
        prisma.activity.findMany({ orderBy: [{ year: "desc" }, { createdAt: "desc" }] }),
        prisma.post.findMany({ orderBy: { publishedAt: "desc" } }),
        prisma.verification.findMany({ orderBy: { updatedAt: "desc" } }),
        prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
      ]);

    return {
      profile: profile!,
      educations,
      skills,
      projects,
      achievements,
      activities,
      posts,
      verifications: verifications.map((v) => ({
        ...v,
        verifiedAt: v.verifiedAt ? v.verifiedAt.toISOString() : null,
        createdAt: v.createdAt.toISOString(),
        updatedAt: v.updatedAt.toISOString(),
      })),
      auditLogs: auditLogs.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      })),
      storageEngine: "postgresql",
    };
  }

  const data = ensureLocalStore();
  return {
    profile: data.profile,
    educations: [...data.educations].sort((a, b) => a.sortOrder - b.sortOrder),
    skills: [...data.skills].sort(
      (a, b) => a.domainCode - b.domainCode || a.sortOrder - b.sortOrder
    ),
    projects: [...data.projects].sort((a, b) => Number(b.featured) - Number(a.featured)),
    achievements: [...data.achievements].sort((a, b) => b.issuedDate.localeCompare(a.issuedDate)),
    activities: [...data.activities].sort((a, b) => b.year - a.year),
    posts: [...data.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    verifications: [...data.verifications].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    auditLogs: [...data.auditLogs]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 40),
    storageEngine: "local-dev-json",
  };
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

export async function authenticateUser(
  email: string,
  password: string
): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      await resetDemoDatabase();
    }
    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
      return null;
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      fullName: user.fullName,
      title: user.title,
      role: user.role,
    };
  }

  const data = ensureLocalStore();
  const user = data.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    return null;
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  return valid ? user : null;
}

async function appendAudit(
  actor: SessionUser,
  action: string,
  target: string,
  detail: string
): Promise<void> {
  const createdAtDate = new Date();
  const createdAtIso = createdAtDate.toISOString();

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const latest = await prisma.auditLog.findFirst({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { entryHash: true },
    });
    const prevHash = latest?.entryHash || "GENESIS";
    const entryHash = computeAuditEntryHash({
      prevHash,
      action,
      actorRole: actor.role,
      actorName: actor.fullName,
      target,
      detail,
      createdAtIso,
    });
    await prisma.auditLog.create({
      data: {
        actorId: actor.userId,
        actorName: actor.fullName,
        actorRole: actor.role,
        action,
        target,
        detail,
        prevHash,
        entryHash,
        createdAt: createdAtDate,
      },
    });
    return;
  }
  const data = ensureLocalStore();
  const latestLocal = [...data.auditLogs].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)
  )[0];
  const prevHash = latestLocal?.entryHash || "GENESIS";
  const entryHash = computeAuditEntryHash({
    prevHash,
    action,
    actorRole: actor.role,
    actorName: actor.fullName,
    target,
    detail,
    createdAtIso,
  });
  data.auditLogs.unshift({
    id: newId("audit"),
    actorId: actor.userId,
    actorName: actor.fullName,
    actorRole: actor.role,
    action,
    target,
    detail,
    prevHash,
    entryHash,
    createdAt: createdAtIso,
  });
  saveLocalStore(data);
}

export async function verifyAuditLogChain(): Promise<{
  valid: boolean;
  totalEntries: number;
  headHash: string | null;
  brokenIds: string[];
}> {
  let orderedLogs: {
    id: string;
    actorName: string;
    actorRole: string;
    action: string;
    target: string;
    detail: string;
    prevHash: string | null;
    entryHash: string | null;
    createdAtIso: string;
  }[] = [];

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const rows = await prisma.auditLog.findMany({
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
    orderedLogs = rows.map((r) => ({
      id: r.id,
      actorName: r.actorName,
      actorRole: r.actorRole,
      action: r.action,
      target: r.target,
      detail: r.detail,
      prevHash: r.prevHash,
      entryHash: r.entryHash,
      createdAtIso: r.createdAt.toISOString(),
    }));
  } else {
    const data = ensureLocalStore();
    orderedLogs = [...data.auditLogs]
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
      .map((r) => ({
        id: r.id,
        actorName: r.actorName,
        actorRole: r.actorRole,
        action: r.action,
        target: r.target,
        detail: r.detail,
        prevHash: r.prevHash ?? null,
        entryHash: r.entryHash ?? null,
        createdAtIso: r.createdAt,
      }));
  }

  let expectedPrev = "GENESIS";
  const brokenIds: string[] = [];
  let headHash: string | null = null;

  for (const row of orderedLogs) {
    const computed = computeAuditEntryHash({
      prevHash: expectedPrev,
      action: row.action,
      actorRole: row.actorRole,
      actorName: row.actorName,
      target: row.target,
      detail: row.detail,
      createdAtIso: row.createdAtIso,
    });
    if (row.prevHash !== expectedPrev || row.entryHash !== computed) {
      brokenIds.push(row.id);
    }
    expectedPrev = row.entryHash || computed;
    headHash = row.entryHash || null;
  }

  return {
    valid: brokenIds.length === 0,
    totalEntries: orderedLogs.length,
    headHash,
    brokenIds,
  };
}

export async function updateProfile(
  patch: Partial<Omit<ProfileRecord, "id">>,
  actor: SessionUser
): Promise<ProfileRecord> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const updated = await prisma.profile.update({
      where: { id: "primary" },
      data: patch,
    });
    await appendAudit(actor, "PROFILE_UPDATED", "M1 Profile", "Cập nhật thông tin định danh M1.");
    return updated;
  }
  const data = ensureLocalStore();
  data.profile = { ...data.profile, ...patch, id: "primary" };
  saveLocalStore(data);
  await appendAudit(actor, "PROFILE_UPDATED", "M1 Profile", "Cập nhật thông tin định danh M1.");
  return data.profile;
}

export async function upsertEducation(
  input: Omit<EducationRecord, "id"> & { id?: string },
  actor: SessionUser
): Promise<EducationRecord> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const record = input.id
      ? await prisma.education.update({ where: { id: input.id }, data: input })
      : await prisma.education.create({ data: input });
    await appendAudit(actor, "EDUCATION_SAVED", record.school, "Lưu mục Học vấn M2.");
    return record;
  }
  const data = ensureLocalStore();
  const id = input.id || newId("edu");
  const record: EducationRecord = { ...input, id };
  const idx = data.educations.findIndex((e) => e.id === id);
  if (idx >= 0) data.educations[idx] = record;
  else data.educations.push(record);
  saveLocalStore(data);
  await appendAudit(actor, "EDUCATION_SAVED", record.school, "Lưu mục Học vấn M2.");
  return record;
}

export async function deleteEducation(id: string, actor: SessionUser): Promise<void> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    await prisma.education.delete({ where: { id } });
  } else {
    const data = ensureLocalStore();
    data.educations = data.educations.filter((e) => e.id !== id);
    saveLocalStore(data);
  }
  await appendAudit(actor, "EDUCATION_DELETED", id, "Xóa mục Học vấn M2.");
}

export async function upsertSkill(
  input: Omit<SkillRecord, "id"> & { id?: string },
  actor: SessionUser
): Promise<SkillRecord> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const record = input.id
      ? await prisma.skill.update({ where: { id: input.id }, data: input })
      : await prisma.skill.create({ data: input });
    await appendAudit(actor, "SKILL_SAVED", record.name, `Lưu kỹ năng M3 (Miền ${record.domainCode}).`);
    return record;
  }
  const data = ensureLocalStore();
  const id = input.id || newId("skill");
  const record: SkillRecord = { ...input, id };
  const idx = data.skills.findIndex((s) => s.id === id);
  if (idx >= 0) data.skills[idx] = record;
  else data.skills.push(record);
  saveLocalStore(data);
  await appendAudit(actor, "SKILL_SAVED", record.name, `Lưu kỹ năng M3 (Miền ${record.domainCode}).`);
  return record;
}

export async function deleteSkill(id: string, actor: SessionUser): Promise<void> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    await prisma.skill.delete({ where: { id } });
  } else {
    const data = ensureLocalStore();
    data.skills = data.skills.filter((s) => s.id !== id);
    saveLocalStore(data);
  }
  await appendAudit(actor, "SKILL_DELETED", id, "Xóa kỹ năng M3.");
}

export async function upsertProject(
  input: Omit<ProjectRecord, "id" | "verifyStatus" | "verifyCode"> & {
    id?: string;
    requestVerification?: boolean;
  },
  actor: SessionUser
): Promise<ProjectRecord> {
  const { requestVerification, ...fields } = input;

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const existing = fields.id
      ? await prisma.project.findUnique({ where: { id: fields.id } })
      : null;

    let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
    let verifyCode: string | null = existing?.verifyCode || null;

    if (requestVerification) {
      verifyStatus = "PENDING";
      verifyCode = verifyCode || generateVerifyCode("PROJECT");
    }

    const record = existing
      ? await prisma.project.update({
          where: { id: existing.id },
          data: { ...fields, verifyStatus, verifyCode },
        })
      : await prisma.project.create({
          data: { ...fields, verifyStatus, verifyCode },
        });

    if (requestVerification && verifyCode) {
      const hash = computeCanonicalHash(canonicalPayloadForProject(record));
      await prisma.verification.upsert({
        where: { verifyCode },
        update: {
          targetTitle: record.titleVi,
          status: "PENDING",
          payloadHash: hash,
          signature: null,
          verifiedAt: null,
          note: "Chủ hồ sơ gửi yêu cầu xác thực dự án.",
        },
        create: {
          verifyCode,
          targetType: "PROJECT",
          targetId: record.id,
          targetTitle: record.titleVi,
          status: "PENDING",
          payloadHash: hash,
          note: "Chủ hồ sơ gửi yêu cầu xác thực dự án.",
        },
      });
    }

    await appendAudit(
      actor,
      existing ? "PROJECT_UPDATED" : "PROJECT_CREATED",
      record.titleVi,
      requestVerification
        ? `Lưu dự án M4 và gửi hàng đợi xác thực (${verifyCode}).`
        : "Lưu dự án M4 (lưu ý: nếu dự án đã xác thực, việc sửa nội dung sẽ khiến trang /verify phát hiện thay đổi)."
    );
    return record;
  }

  const data = ensureLocalStore();
  const existing = fields.id ? data.projects.find((p) => p.id === fields.id) : undefined;
  let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
  let verifyCode: string | null = existing?.verifyCode || null;

  if (requestVerification) {
    verifyStatus = "PENDING";
    verifyCode = verifyCode || generateVerifyCode("PROJECT");
  }

  const record: ProjectRecord = {
    ...fields,
    id: existing?.id || newId("proj"),
    verifyStatus,
    verifyCode,
  };

  if (existing) {
    data.projects = data.projects.map((p) => (p.id === existing.id ? record : p));
  } else {
    data.projects.unshift(record);
  }

  if (requestVerification && verifyCode) {
    const hash = computeCanonicalHash(canonicalPayloadForProject(record));
    const now = new Date().toISOString();
    const existingVerIdx = data.verifications.findIndex((v) => v.verifyCode === verifyCode);
    const verObj: VerificationRecord = {
      id: existingVerIdx >= 0 ? data.verifications[existingVerIdx].id : newId("ver"),
      verifyCode,
      targetType: "PROJECT",
      targetId: record.id,
      targetTitle: record.titleVi,
      status: "PENDING",
      payloadHash: hash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: "Chủ hồ sơ gửi yêu cầu xác thực dự án.",
      verifiedAt: null,
      createdAt: existingVerIdx >= 0 ? data.verifications[existingVerIdx].createdAt : now,
      updatedAt: now,
    };
    if (existingVerIdx >= 0) data.verifications[existingVerIdx] = verObj;
    else data.verifications.unshift(verObj);
  }

  saveLocalStore(data);
  await appendAudit(
    actor,
    existing ? "PROJECT_UPDATED" : "PROJECT_CREATED",
    record.titleVi,
    requestVerification
      ? `Lưu dự án M4 và gửi hàng đợi xác thực (${verifyCode}).`
      : "Lưu dự án M4."
  );
  return record;
}

export async function deleteProject(id: string, actor: SessionUser): Promise<void> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const found = await prisma.project.findUnique({ where: { id } });
    if (found?.verifyCode) {
      await prisma.verification.deleteMany({ where: { verifyCode: found.verifyCode } });
    }
    await prisma.project.delete({ where: { id } });
  } else {
    const data = ensureLocalStore();
    const found = data.projects.find((p) => p.id === id);
    data.projects = data.projects.filter((p) => p.id !== id);
    if (found?.verifyCode) {
      data.verifications = data.verifications.filter((v) => v.verifyCode !== found.verifyCode);
    }
    saveLocalStore(data);
  }
  await appendAudit(actor, "PROJECT_DELETED", id, "Xóa dự án M4.");
}

export async function upsertAchievement(
  input: Omit<AchievementRecord, "id" | "verifyStatus" | "verifyCode"> & {
    id?: string;
    requestVerification?: boolean;
  },
  actor: SessionUser
): Promise<AchievementRecord> {
  const { requestVerification, ...fields } = input;

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const existing = fields.id
      ? await prisma.achievement.findUnique({ where: { id: fields.id } })
      : null;

    let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
    let verifyCode: string | null = existing?.verifyCode || null;

    if (requestVerification) {
      verifyStatus = "PENDING";
      verifyCode = verifyCode || generateVerifyCode("ACHIEVEMENT");
    }

    const record = existing
      ? await prisma.achievement.update({
          where: { id: existing.id },
          data: { ...fields, verifyStatus, verifyCode },
        })
      : await prisma.achievement.create({
          data: { ...fields, verifyStatus, verifyCode },
        });

    if (requestVerification && verifyCode) {
      const hash = computeCanonicalHash(canonicalPayloadForAchievement(record));
      await prisma.verification.upsert({
        where: { verifyCode },
        update: {
          targetTitle: record.titleVi,
          status: "PENDING",
          payloadHash: hash,
          signature: null,
          verifiedAt: null,
          note: "Chủ hồ sơ gửi yêu cầu xác thực chứng chỉ/thành tích.",
        },
        create: {
          verifyCode,
          targetType: "ACHIEVEMENT",
          targetId: record.id,
          targetTitle: record.titleVi,
          status: "PENDING",
          payloadHash: hash,
          note: "Chủ hồ sơ gửi yêu cầu xác thực chứng chỉ/thành tích.",
        },
      });
    }

    await appendAudit(actor, "ACHIEVEMENT_SAVED", record.titleVi, "Lưu thành tích/chứng chỉ M5.");
    return record;
  }

  const data = ensureLocalStore();
  const existing = fields.id ? data.achievements.find((a) => a.id === fields.id) : undefined;
  let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
  let verifyCode: string | null = existing?.verifyCode || null;

  if (requestVerification) {
    verifyStatus = "PENDING";
    verifyCode = verifyCode || generateVerifyCode("ACHIEVEMENT");
  }

  const record: AchievementRecord = {
    ...fields,
    id: existing?.id || newId("ach"),
    verifyStatus,
    verifyCode,
  };

  if (existing) {
    data.achievements = data.achievements.map((a) => (a.id === existing.id ? record : a));
  } else {
    data.achievements.unshift(record);
  }

  if (requestVerification && verifyCode) {
    const hash = computeCanonicalHash(canonicalPayloadForAchievement(record));
    const now = new Date().toISOString();
    const existingVerIdx = data.verifications.findIndex((v) => v.verifyCode === verifyCode);
    const verObj: VerificationRecord = {
      id: existingVerIdx >= 0 ? data.verifications[existingVerIdx].id : newId("ver"),
      verifyCode,
      targetType: "ACHIEVEMENT",
      targetId: record.id,
      targetTitle: record.titleVi,
      status: "PENDING",
      payloadHash: hash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: "Chủ hồ sơ gửi yêu cầu xác thực chứng chỉ/thành tích.",
      verifiedAt: null,
      createdAt: existingVerIdx >= 0 ? data.verifications[existingVerIdx].createdAt : now,
      updatedAt: now,
    };
    if (existingVerIdx >= 0) data.verifications[existingVerIdx] = verObj;
    else data.verifications.unshift(verObj);
  }

  saveLocalStore(data);
  await appendAudit(actor, "ACHIEVEMENT_SAVED", record.titleVi, "Lưu thành tích/chứng chỉ M5.");
  return record;
}

export async function deleteAchievement(id: string, actor: SessionUser): Promise<void> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const found = await prisma.achievement.findUnique({ where: { id } });
    if (found?.verifyCode) {
      await prisma.verification.deleteMany({ where: { verifyCode: found.verifyCode } });
    }
    await prisma.achievement.delete({ where: { id } });
  } else {
    const data = ensureLocalStore();
    const found = data.achievements.find((a) => a.id === id);
    data.achievements = data.achievements.filter((a) => a.id !== id);
    if (found?.verifyCode) {
      data.verifications = data.verifications.filter((v) => v.verifyCode !== found.verifyCode);
    }
    saveLocalStore(data);
  }
  await appendAudit(actor, "ACHIEVEMENT_DELETED", id, "Xóa thành tích/chứng chỉ M5.");
}

export async function upsertActivity(
  input: Omit<ActivityRecord, "id" | "verifyStatus" | "verifyCode"> & {
    id?: string;
    requestVerification?: boolean;
  },
  actor: SessionUser
): Promise<ActivityRecord> {
  const { requestVerification, ...fields } = input;

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const existing = fields.id
      ? await prisma.activity.findUnique({ where: { id: fields.id } })
      : null;

    let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
    let verifyCode: string | null = existing?.verifyCode || null;

    if (requestVerification) {
      verifyStatus = "PENDING";
      verifyCode = verifyCode || generateVerifyCode("ACTIVITY");
    }

    const record = existing
      ? await prisma.activity.update({
          where: { id: existing.id },
          data: { ...fields, verifyStatus, verifyCode },
        })
      : await prisma.activity.create({
          data: { ...fields, verifyStatus, verifyCode },
        });

    if (requestVerification && verifyCode) {
      const hash = computeCanonicalHash(canonicalPayloadForActivity(record));
      await prisma.verification.upsert({
        where: { verifyCode },
        update: {
          targetTitle: record.titleVi,
          status: "PENDING",
          payloadHash: hash,
          signature: null,
          verifiedAt: null,
          note: "Chủ hồ sơ gửi yêu cầu xác thực hoạt động M6.",
        },
        create: {
          verifyCode,
          targetType: "ACTIVITY",
          targetId: record.id,
          targetTitle: record.titleVi,
          status: "PENDING",
          payloadHash: hash,
          note: "Chủ hồ sơ gửi yêu cầu xác thực hoạt động M6.",
        },
      });
    }

    await appendAudit(actor, "ACTIVITY_SAVED", record.titleVi, "Lưu hoạt động M6.");
    return record;
  }

  const data = ensureLocalStore();
  const existing = fields.id ? data.activities.find((a) => a.id === fields.id) : undefined;
  let verifyStatus: VerificationStatus = existing?.verifyStatus || "UNVERIFIED";
  let verifyCode: string | null = existing?.verifyCode || null;

  if (requestVerification) {
    verifyStatus = "PENDING";
    verifyCode = verifyCode || generateVerifyCode("ACTIVITY");
  }

  const record: ActivityRecord = {
    ...fields,
    id: existing?.id || newId("act"),
    verifyStatus,
    verifyCode,
  };

  if (existing) {
    data.activities = data.activities.map((a) => (a.id === existing.id ? record : a));
  } else {
    data.activities.unshift(record);
  }

  if (requestVerification && verifyCode) {
    const hash = computeCanonicalHash(canonicalPayloadForActivity(record));
    const now = new Date().toISOString();
    const existingVerIdx = data.verifications.findIndex((v) => v.verifyCode === verifyCode);
    const verObj: VerificationRecord = {
      id: existingVerIdx >= 0 ? data.verifications[existingVerIdx].id : newId("ver"),
      verifyCode,
      targetType: "ACTIVITY",
      targetId: record.id,
      targetTitle: record.titleVi,
      status: "PENDING",
      payloadHash: hash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: "Chủ hồ sơ gửi yêu cầu xác thực hoạt động M6.",
      verifiedAt: null,
      createdAt: existingVerIdx >= 0 ? data.verifications[existingVerIdx].createdAt : now,
      updatedAt: now,
    };
    if (existingVerIdx >= 0) data.verifications[existingVerIdx] = verObj;
    else data.verifications.unshift(verObj);
  }

  saveLocalStore(data);
  await appendAudit(actor, "ACTIVITY_SAVED", record.titleVi, "Lưu hoạt động M6.");
  return record;
}

export async function deleteActivity(id: string, actor: SessionUser): Promise<void> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const found = await prisma.activity.findUnique({ where: { id } });
    if (found?.verifyCode) {
      await prisma.verification.deleteMany({ where: { verifyCode: found.verifyCode } });
    }
    await prisma.activity.delete({ where: { id } });
  } else {
    const data = ensureLocalStore();
    const found = data.activities.find((a) => a.id === id);
    data.activities = data.activities.filter((a) => a.id !== id);
    if (found?.verifyCode) {
      data.verifications = data.verifications.filter((v) => v.verifyCode !== found.verifyCode);
    }
    saveLocalStore(data);
  }
  await appendAudit(actor, "ACTIVITY_DELETED", id, "Xóa hoạt động M6.");
}

export async function upsertPost(
  input: Omit<PostRecord, "id"> & { id?: string },
  actor: SessionUser
): Promise<PostRecord> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const record = input.id
      ? await prisma.post.update({ where: { id: input.id }, data: input })
      : await prisma.post.create({ data: input });
    await appendAudit(actor, "POST_SAVED", record.titleVi, "Lưu bài viết M7.");
    return record;
  }
  const data = ensureLocalStore();
  const id = input.id || newId("post");
  const record: PostRecord = { ...input, id };
  const idx = data.posts.findIndex((p) => p.id === id);
  if (idx >= 0) data.posts[idx] = record;
  else data.posts.unshift(record);
  saveLocalStore(data);
  await appendAudit(actor, "POST_SAVED", record.titleVi, "Lưu bài viết M7.");
  return record;
}

export async function deletePost(id: string, actor: SessionUser): Promise<void> {
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    await prisma.post.delete({ where: { id } });
  } else {
    const data = ensureLocalStore();
    data.posts = data.posts.filter((p) => p.id !== id);
    saveLocalStore(data);
  }
  await appendAudit(actor, "POST_DELETED", id, "Xóa bài viết M7.");
}

export async function decideVerification(
  verifyCode: string,
  decision: "VERIFIED" | "REJECTED",
  note: string,
  verifier: SessionUser
): Promise<VerificationRecord> {
  const snapshot = await getPortfolioSnapshot();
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

  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    const updated = await prisma.verification.update({
      where: { verifyCode },
      data: {
        status: decision,
        payloadHash: liveHash,
        signature: signed?.signature || null,
        publicKeyId: signed?.publicKeyId || null,
        verifierId: verifier.userId,
        verifierName: verifier.fullName,
        verifierTitle: verifier.title,
        note: note || (decision === "VERIFIED" ? "Đã xác thực hợp lệ." : "Từ chối xác thực."),
        verifiedAt: decision === "VERIFIED" ? new Date(nowIso) : null,
      },
    });

    if (ver.targetType === "PROJECT") {
      await prisma.project.update({
        where: { id: ver.targetId },
        data: { verifyStatus: decision },
      });
    } else if (ver.targetType === "ACHIEVEMENT") {
      await prisma.achievement.update({
        where: { id: ver.targetId },
        data: { verifyStatus: decision },
      });
    } else if (ver.targetType === "ACTIVITY") {
      await prisma.activity.update({
        where: { id: ver.targetId },
        data: { verifyStatus: decision },
      });
    }

    await appendAudit(
      verifier,
      decision === "VERIFIED" ? "EVIDENCE_SIGNED" : "EVIDENCE_REJECTED",
      verifyCode,
      decision === "VERIFIED"
        ? `Ký số Ed25519 hợp lệ cho ${ver.targetTitle} (SHA-256 ${liveHash.slice(0, 12)}...).`
        : `Từ chối xác thực ${ver.targetTitle}: ${note}`
    );

    return {
      ...updated,
      verifiedAt: updated.verifiedAt ? updated.verifiedAt.toISOString() : null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  const data = ensureLocalStore();
  const updated: VerificationRecord = {
    ...ver,
    status: decision,
    payloadHash: liveHash,
    signature: signed?.signature || null,
    publicKeyId: signed?.publicKeyId || null,
    verifierId: verifier.userId,
    verifierName: verifier.fullName,
    verifierTitle: verifier.title,
    note: note || (decision === "VERIFIED" ? "Đã xác thực hợp lệ." : "Từ chối xác thực."),
    verifiedAt: decision === "VERIFIED" ? nowIso : null,
    updatedAt: nowIso,
  };

  data.verifications = data.verifications.map((v) =>
    v.verifyCode === verifyCode ? updated : v
  );
  if (ver.targetType === "PROJECT") {
    data.projects = data.projects.map((p) =>
      p.id === ver.targetId ? { ...p, verifyStatus: decision } : p
    );
  } else if (ver.targetType === "ACHIEVEMENT") {
    data.achievements = data.achievements.map((a) =>
      a.id === ver.targetId ? { ...a, verifyStatus: decision } : a
    );
  } else if (ver.targetType === "ACTIVITY") {
    data.activities = data.activities.map((a) =>
      a.id === ver.targetId ? { ...a, verifyStatus: decision } : a
    );
  }

  saveLocalStore(data);
  await appendAudit(
    verifier,
    decision === "VERIFIED" ? "EVIDENCE_SIGNED" : "EVIDENCE_REJECTED",
    verifyCode,
    decision === "VERIFIED"
      ? `Ký số Ed25519 hợp lệ cho ${ver.targetTitle} (SHA-256 ${liveHash.slice(0, 12)}...).`
      : `Từ chối xác thực ${ver.targetTitle}: ${note}`
  );
  return updated;
}

export function evaluateVerificationOnSnapshot(
  snapshot: PortfolioSnapshot,
  verifyCode: string
) {
  const verification = snapshot.verifications.find(
    (v) => v.verifyCode.toUpperCase() === verifyCode.trim().toUpperCase()
  );
  if (!verification) return null;

  let targetData: ProjectRecord | AchievementRecord | ActivityRecord | null = null;
  let liveHash = verification.payloadHash;

  if (verification.targetType === "PROJECT") {
    const item = snapshot.projects.find((p) => p.id === verification.targetId) || null;
    targetData = item;
    if (item) liveHash = computeCanonicalHash(canonicalPayloadForProject(item));
  } else if (verification.targetType === "ACHIEVEMENT") {
    const item = snapshot.achievements.find((a) => a.id === verification.targetId) || null;
    targetData = item;
    if (item) liveHash = computeCanonicalHash(canonicalPayloadForAchievement(item));
  } else if (verification.targetType === "ACTIVITY") {
    const item = snapshot.activities.find((a) => a.id === verification.targetId) || null;
    targetData = item;
    if (item) liveHash = computeCanonicalHash(canonicalPayloadForActivity(item));
  }

  const check = verifyEd25519Proof(verification, liveHash);
  return {
    verification,
    targetData,
    profile: snapshot.profile,
    ...check,
  };
}

export async function inspectVerificationByCode(verifyCode: string) {
  const snapshot = await getPortfolioSnapshot();
  return evaluateVerificationOnSnapshot(snapshot, verifyCode);
}

export async function inspectPublicVerificationByCode(verifyCode: string) {
  const snapshot = await getPublicPortfolioSnapshot();
  return evaluateVerificationOnSnapshot(snapshot, verifyCode);
}

export async function resetDemoDatabase(actor?: SessionUser): Promise<void> {
  const bundle = createSeedBundle();
  if (isPostgresConfigured()) {
    const prisma = getPrisma();
    await prisma.$transaction(
      async (tx) => {
        await tx.auditLog.deleteMany();
        await tx.verification.deleteMany();
        await tx.post.deleteMany();
        await tx.activity.deleteMany();
        await tx.achievement.deleteMany();
        await tx.project.deleteMany();
        await tx.skill.deleteMany();
        await tx.education.deleteMany();
        await tx.profile.deleteMany();
        await tx.user.deleteMany();

        await tx.user.createMany({ data: bundle.users });
        await tx.profile.create({ data: bundle.profile });
        await tx.education.createMany({ data: bundle.educations });
        await tx.skill.createMany({ data: bundle.skills });
        await tx.project.createMany({ data: bundle.projects });
        await tx.achievement.createMany({ data: bundle.achievements });
        await tx.activity.createMany({ data: bundle.activities });
        await tx.post.createMany({ data: bundle.posts });
        await tx.verification.createMany({
          data: bundle.verifications.map((v) => ({
            ...v,
            verifiedAt: v.verifiedAt ? new Date(v.verifiedAt) : null,
            createdAt: new Date(v.createdAt),
            updatedAt: new Date(v.updatedAt),
          })),
        });
        await tx.auditLog.createMany({
          data: bundle.auditLogs.map((l) => ({
            ...l,
            createdAt: new Date(l.createdAt),
          })),
        });
        if (actor) {
          const resetAt = new Date();
          const resetAtIso = resetAt.toISOString();
          const prevHash =
            bundle.auditLogs[bundle.auditLogs.length - 1]?.entryHash || "GENESIS";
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
          await tx.auditLog.create({
            data: {
              actorId: actor.userId,
              actorName: actor.fullName,
              actorRole: actor.role,
              action: "DEMO_RESET",
              target: "Toàn bộ CSDL",
              detail,
              prevHash,
              entryHash,
              createdAt: resetAt,
            },
          });
        }
      },
      { timeout: 25000, maxWait: 10000 }
    );
    return;
  }

  if (actor) {
    const resetAtIso = new Date().toISOString();
    const prevHash =
      bundle.auditLogs[bundle.auditLogs.length - 1]?.entryHash || "GENESIS";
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
    bundle.auditLogs.unshift({
      id: newId("audit"),
      actorId: actor.userId,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: "DEMO_RESET",
      target: "Toàn bộ CSDL",
      detail,
      prevHash,
      entryHash,
      createdAt: resetAtIso,
    });
  }
  saveLocalStore(bundle);
}
