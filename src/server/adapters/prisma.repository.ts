import type {
  AchievementRecord,
  ActivityRecord,
  AuditLogRecord,
  EducationRecord,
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
import { getPrisma } from "@/lib/prisma";
import type {
  AuditEntryInsert,
  PendingVerificationUpsert,
  PortfolioRepository,
  SiteChromeMeta,
  StorageHealthResult,
  VerificationDecisionUpdate,
} from "./types";

export class PrismaPortfolioRepository implements PortfolioRepository {
  readonly engine = "postgresql" as const;

  private async ensureSeeded(): Promise<void> {
    const prisma = getPrisma();
    const profile = await prisma.profile.findUnique({
      where: { id: "primary" },
      select: { id: true },
    });
    if (!profile) {
      await this.resetFromSeed(createSeedBundle());
    }
  }

  async getSiteChromeMeta(): Promise<SiteChromeMeta> {
    const prisma = getPrisma();
    await this.ensureSeeded();
    const profile = await prisma.profile.findUnique({
      where: { id: "primary" },
      select: { fullName: true, domainName: true },
    });
    return {
      fullName: profile?.fullName || "Phạm Nguyễn Hưng",
      domainName: profile?.domainName || "phamhung08.id.vn",
      storageEngine: "postgresql",
    };
  }

  async checkHealth(): Promise<StorageHealthResult> {
    const prisma = getPrisma();
    await this.ensureSeeded();
    const profile = await prisma.profile.findUnique({
      where: { id: "primary" },
      select: { domainName: true },
    });
    return {
      storageEngine: "postgresql",
      postgresConfigured: true,
      domain: profile?.domainName || "phamhung08.id.vn",
    };
  }

  async getSnapshot(): Promise<PortfolioSnapshot> {
    const prisma = getPrisma();
    await this.ensureSeeded();

    const [
      profile,
      educations,
      skills,
      projects,
      achievements,
      activities,
      posts,
      verifications,
      auditLogs,
    ] = await Promise.all([
      prisma.profile.findUnique({ where: { id: "primary" } }),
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

  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | null> {
    const prisma = getPrisma();
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      await this.resetFromSeed(createSeedBundle());
    }
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        fullName: true,
        title: true,
        role: true,
      },
    });
    return user ?? null;
  }

  async getLatestAuditHash(): Promise<string> {
    const prisma = getPrisma();
    const latest = await prisma.auditLog.findFirst({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { entryHash: true },
    });
    return latest?.entryHash || "GENESIS";
  }

  async appendAuditEntry(entry: AuditEntryInsert): Promise<void> {
    const prisma = getPrisma();
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId,
        actorName: entry.actorName,
        actorRole: entry.actorRole,
        action: entry.action,
        target: entry.target,
        detail: entry.detail,
        prevHash: entry.prevHash,
        entryHash: entry.entryHash,
        createdAt: new Date(entry.createdAtIso),
      },
    });
  }

  async getOrderedAuditLogs(): Promise<AuditLogRecord[]> {
    const prisma = getPrisma();
    const rows = await prisma.auditLog.findMany({
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
    return rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async updateProfile(patch: Partial<Omit<ProfileRecord, "id">>): Promise<ProfileRecord> {
    return getPrisma().profile.update({
      where: { id: "primary" },
      data: patch,
    });
  }

  async upsertEducation(
    input: Omit<EducationRecord, "id"> & { id?: string }
  ): Promise<EducationRecord> {
    const prisma = getPrisma();
    return input.id
      ? prisma.education.update({ where: { id: input.id }, data: input })
      : prisma.education.create({ data: input });
  }

  async deleteEducation(id: string): Promise<void> {
    await getPrisma().education.delete({ where: { id } });
  }

  async upsertSkill(input: Omit<SkillRecord, "id"> & { id?: string }): Promise<SkillRecord> {
    const prisma = getPrisma();
    return input.id
      ? prisma.skill.update({ where: { id: input.id }, data: input })
      : prisma.skill.create({ data: input });
  }

  async deleteSkill(id: string): Promise<void> {
    await getPrisma().skill.delete({ where: { id } });
  }

  async findProjectById(id: string): Promise<ProjectRecord | null> {
    return getPrisma().project.findUnique({ where: { id } });
  }

  async saveProject(
    fields: Omit<ProjectRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<ProjectRecord> {
    const prisma = getPrisma();
    return fields.id
      ? prisma.project.update({ where: { id: fields.id }, data: fields })
      : prisma.project.create({ data: fields });
  }

  async deleteProject(id: string): Promise<void> {
    const prisma = getPrisma();
    const found = await prisma.project.findUnique({
      where: { id },
      select: { verifyCode: true },
    });
    if (found?.verifyCode) {
      await prisma.verification.deleteMany({ where: { verifyCode: found.verifyCode } });
    }
    await prisma.project.delete({ where: { id } });
  }

  async findAchievementById(id: string): Promise<AchievementRecord | null> {
    return getPrisma().achievement.findUnique({ where: { id } });
  }

  async saveAchievement(
    fields: Omit<AchievementRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<AchievementRecord> {
    const prisma = getPrisma();
    return fields.id
      ? prisma.achievement.update({ where: { id: fields.id }, data: fields })
      : prisma.achievement.create({ data: fields });
  }

  async deleteAchievement(id: string): Promise<void> {
    const prisma = getPrisma();
    const found = await prisma.achievement.findUnique({
      where: { id },
      select: { verifyCode: true },
    });
    if (found?.verifyCode) {
      await prisma.verification.deleteMany({ where: { verifyCode: found.verifyCode } });
    }
    await prisma.achievement.delete({ where: { id } });
  }

  async findActivityById(id: string): Promise<ActivityRecord | null> {
    return getPrisma().activity.findUnique({ where: { id } });
  }

  async saveActivity(
    fields: Omit<ActivityRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<ActivityRecord> {
    const prisma = getPrisma();
    return fields.id
      ? prisma.activity.update({ where: { id: fields.id }, data: fields })
      : prisma.activity.create({ data: fields });
  }

  async deleteActivity(id: string): Promise<void> {
    const prisma = getPrisma();
    const found = await prisma.activity.findUnique({
      where: { id },
      select: { verifyCode: true },
    });
    if (found?.verifyCode) {
      await prisma.verification.deleteMany({ where: { verifyCode: found.verifyCode } });
    }
    await prisma.activity.delete({ where: { id } });
  }

  async upsertPost(input: Omit<PostRecord, "id"> & { id?: string }): Promise<PostRecord> {
    const prisma = getPrisma();
    return input.id
      ? prisma.post.update({ where: { id: input.id }, data: input })
      : prisma.post.create({ data: input });
  }

  async deletePost(id: string): Promise<void> {
    await getPrisma().post.delete({ where: { id } });
  }

  async upsertPendingVerification(input: PendingVerificationUpsert): Promise<void> {
    await getPrisma().verification.upsert({
      where: { verifyCode: input.verifyCode },
      update: {
        targetTitle: input.targetTitle,
        status: "PENDING",
        payloadHash: input.payloadHash,
        signature: null,
        verifiedAt: null,
        note: input.note,
      },
      create: {
        verifyCode: input.verifyCode,
        targetType: input.targetType,
        targetId: input.targetId,
        targetTitle: input.targetTitle,
        status: "PENDING",
        payloadHash: input.payloadHash,
        note: input.note,
      },
    });
  }

  async applyVerificationDecision(input: VerificationDecisionUpdate): Promise<VerificationRecord> {
    const prisma = getPrisma();
    const updated = await prisma.verification.update({
      where: { verifyCode: input.verifyCode },
      data: {
        status: input.decision,
        payloadHash: input.payloadHash,
        signature: input.signature,
        publicKeyId: input.publicKeyId,
        verifierId: input.verifierId,
        verifierName: input.verifierName,
        verifierTitle: input.verifierTitle,
        note: input.note,
        verifiedAt: input.verifiedAtIso ? new Date(input.verifiedAtIso) : null,
      },
    });

    if (input.targetType === "PROJECT") {
      await prisma.project.update({
        where: { id: input.targetId },
        data: { verifyStatus: input.decision },
      });
    } else if (input.targetType === "ACHIEVEMENT") {
      await prisma.achievement.update({
        where: { id: input.targetId },
        data: { verifyStatus: input.decision },
      });
    } else if (input.targetType === "ACTIVITY") {
      await prisma.activity.update({
        where: { id: input.targetId },
        data: { verifyStatus: input.decision },
      });
    }

    return {
      ...updated,
      verifiedAt: updated.verifiedAt ? updated.verifiedAt.toISOString() : null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async resetFromSeed(bundle: SeedBundle, resetAudit?: AuditEntryInsert): Promise<void> {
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
        if (resetAudit) {
          await tx.auditLog.create({
            data: {
              actorId: resetAudit.actorId,
              actorName: resetAudit.actorName,
              actorRole: resetAudit.actorRole,
              action: resetAudit.action,
              target: resetAudit.target,
              detail: resetAudit.detail,
              prevHash: resetAudit.prevHash,
              entryHash: resetAudit.entryHash,
              createdAt: new Date(resetAudit.createdAtIso),
            },
          });
        }
      },
      { timeout: 25000, maxWait: 10000 }
    );
  }
}
