import crypto from "crypto";
import fs from "fs";
import path from "path";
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
import type {
  AuditEntryInsert,
  PendingVerificationUpsert,
  PortfolioRepository,
  SiteChromeMeta,
  StorageHealthResult,
  VerificationDecisionUpdate,
} from "./types";

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString("hex")}`;
}

export class JsonFallbackRepository implements PortfolioRepository {
  readonly engine = "local-dev-json" as const;
  private memoryStore: SeedBundle | null = null;
  private readonly primaryPath: string;
  private readonly fallbackPath: string;

  constructor(options?: { primaryPath?: string; fallbackPath?: string; initialBundle?: SeedBundle }) {
    this.primaryPath =
      options?.primaryPath ?? path.join(process.cwd(), ".data", "eportfolio-dev.json");
    this.fallbackPath = options?.fallbackPath ?? path.join("/tmp", ".eportfolio-dev.json");
    if (options?.initialBundle) {
      this.memoryStore = options.initialBundle;
    }
  }

  private resolveWritablePath(): string {
    try {
      const dir = path.dirname(this.primaryPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);
      return this.primaryPath;
    } catch {
      return this.fallbackPath;
    }
  }

  private ensureStore(): SeedBundle {
    if (this.memoryStore) return this.memoryStore;
    const targetPath = this.resolveWritablePath();
    try {
      const dir = path.dirname(targetPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      if (!fs.existsSync(targetPath)) {
        const seed = createSeedBundle();
        fs.writeFileSync(targetPath, JSON.stringify(seed, null, 2), "utf8");
        this.memoryStore = seed;
        return seed;
      }
      const raw = fs.readFileSync(targetPath, "utf8");
      this.memoryStore = JSON.parse(raw) as SeedBundle;
      return this.memoryStore;
    } catch {
      this.memoryStore = createSeedBundle();
      return this.memoryStore;
    }
  }

  private saveStore(data: SeedBundle): void {
    this.memoryStore = data;
    const targetPath = this.resolveWritablePath();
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

  async getSiteChromeMeta(): Promise<SiteChromeMeta> {
    const data = this.ensureStore();
    return {
      fullName: data.profile.fullName,
      domainName: data.profile.domainName,
      storageEngine: "local-dev-json",
    };
  }

  async checkHealth(): Promise<StorageHealthResult> {
    const data = this.ensureStore();
    return {
      storageEngine: "local-dev-json",
      postgresConfigured: false,
      domain: data.profile.domainName,
    };
  }

  async getSnapshot(): Promise<PortfolioSnapshot> {
    const data = this.ensureStore();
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

  async findUserByEmail(normalizedEmail: string): Promise<UserRecord | null> {
    const data = this.ensureStore();
    return data.users.find((u) => u.email.toLowerCase() === normalizedEmail) ?? null;
  }

  async getLatestAuditHash(): Promise<string> {
    const data = this.ensureStore();
    const latest = [...data.auditLogs].sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)
    )[0];
    return latest?.entryHash || "GENESIS";
  }

  async appendAuditEntry(entry: AuditEntryInsert): Promise<void> {
    const data = this.ensureStore();
    data.auditLogs.unshift({
      id: newId("audit"),
      actorId: entry.actorId,
      actorName: entry.actorName,
      actorRole: entry.actorRole,
      action: entry.action,
      target: entry.target,
      detail: entry.detail,
      prevHash: entry.prevHash,
      entryHash: entry.entryHash,
      createdAt: entry.createdAtIso,
    });
    this.saveStore(data);
  }

  async getOrderedAuditLogs(): Promise<AuditLogRecord[]> {
    const data = this.ensureStore();
    return [...data.auditLogs].sort(
      (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)
    );
  }

  async updateProfile(patch: Partial<Omit<ProfileRecord, "id">>): Promise<ProfileRecord> {
    const data = this.ensureStore();
    data.profile = { ...data.profile, ...patch, id: "primary" };
    this.saveStore(data);
    return data.profile;
  }

  async upsertEducation(
    input: Omit<EducationRecord, "id"> & { id?: string }
  ): Promise<EducationRecord> {
    const data = this.ensureStore();
    const id = input.id || newId("edu");
    const record: EducationRecord = { ...input, id };
    const idx = data.educations.findIndex((e) => e.id === id);
    if (idx >= 0) data.educations[idx] = record;
    else data.educations.push(record);
    this.saveStore(data);
    return record;
  }

  async deleteEducation(id: string): Promise<void> {
    const data = this.ensureStore();
    data.educations = data.educations.filter((e) => e.id !== id);
    this.saveStore(data);
  }

  async upsertSkill(input: Omit<SkillRecord, "id"> & { id?: string }): Promise<SkillRecord> {
    const data = this.ensureStore();
    const id = input.id || newId("skill");
    const record: SkillRecord = { ...input, id };
    const idx = data.skills.findIndex((s) => s.id === id);
    if (idx >= 0) data.skills[idx] = record;
    else data.skills.push(record);
    this.saveStore(data);
    return record;
  }

  async deleteSkill(id: string): Promise<void> {
    const data = this.ensureStore();
    data.skills = data.skills.filter((s) => s.id !== id);
    this.saveStore(data);
  }

  async findProjectById(id: string): Promise<ProjectRecord | null> {
    return this.ensureStore().projects.find((p) => p.id === id) ?? null;
  }

  async saveProject(
    fields: Omit<ProjectRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<ProjectRecord> {
    const data = this.ensureStore();
    const existing = fields.id ? data.projects.find((p) => p.id === fields.id) : undefined;
    const record: ProjectRecord = { ...fields, id: existing?.id || newId("proj") };
    if (existing) {
      data.projects = data.projects.map((p) => (p.id === existing.id ? record : p));
    } else {
      data.projects.unshift(record);
    }
    this.saveStore(data);
    return record;
  }

  async deleteProject(id: string): Promise<void> {
    const data = this.ensureStore();
    const found = data.projects.find((p) => p.id === id);
    data.projects = data.projects.filter((p) => p.id !== id);
    if (found?.verifyCode) {
      data.verifications = data.verifications.filter((v) => v.verifyCode !== found.verifyCode);
    }
    this.saveStore(data);
  }

  async findAchievementById(id: string): Promise<AchievementRecord | null> {
    return this.ensureStore().achievements.find((a) => a.id === id) ?? null;
  }

  async saveAchievement(
    fields: Omit<AchievementRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<AchievementRecord> {
    const data = this.ensureStore();
    const existing = fields.id ? data.achievements.find((a) => a.id === fields.id) : undefined;
    const record: AchievementRecord = { ...fields, id: existing?.id || newId("ach") };
    if (existing) {
      data.achievements = data.achievements.map((a) => (a.id === existing.id ? record : a));
    } else {
      data.achievements.unshift(record);
    }
    this.saveStore(data);
    return record;
  }

  async deleteAchievement(id: string): Promise<void> {
    const data = this.ensureStore();
    const found = data.achievements.find((a) => a.id === id);
    data.achievements = data.achievements.filter((a) => a.id !== id);
    if (found?.verifyCode) {
      data.verifications = data.verifications.filter((v) => v.verifyCode !== found.verifyCode);
    }
    this.saveStore(data);
  }

  async findActivityById(id: string): Promise<ActivityRecord | null> {
    return this.ensureStore().activities.find((a) => a.id === id) ?? null;
  }

  async saveActivity(
    fields: Omit<ActivityRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<ActivityRecord> {
    const data = this.ensureStore();
    const existing = fields.id ? data.activities.find((a) => a.id === fields.id) : undefined;
    const record: ActivityRecord = { ...fields, id: existing?.id || newId("act") };
    if (existing) {
      data.activities = data.activities.map((a) => (a.id === existing.id ? record : a));
    } else {
      data.activities.unshift(record);
    }
    this.saveStore(data);
    return record;
  }

  async deleteActivity(id: string): Promise<void> {
    const data = this.ensureStore();
    const found = data.activities.find((a) => a.id === id);
    data.activities = data.activities.filter((a) => a.id !== id);
    if (found?.verifyCode) {
      data.verifications = data.verifications.filter((v) => v.verifyCode !== found.verifyCode);
    }
    this.saveStore(data);
  }

  async upsertPost(input: Omit<PostRecord, "id"> & { id?: string }): Promise<PostRecord> {
    const data = this.ensureStore();
    const id = input.id || newId("post");
    const record: PostRecord = { ...input, id };
    const idx = data.posts.findIndex((p) => p.id === id);
    if (idx >= 0) data.posts[idx] = record;
    else data.posts.unshift(record);
    this.saveStore(data);
    return record;
  }

  async deletePost(id: string): Promise<void> {
    const data = this.ensureStore();
    data.posts = data.posts.filter((p) => p.id !== id);
    this.saveStore(data);
  }

  async upsertPendingVerification(input: PendingVerificationUpsert): Promise<void> {
    const data = this.ensureStore();
    const now = new Date().toISOString();
    const existingIdx = data.verifications.findIndex((v) => v.verifyCode === input.verifyCode);
    const verObj: VerificationRecord = {
      id: existingIdx >= 0 ? data.verifications[existingIdx].id : newId("ver"),
      verifyCode: input.verifyCode,
      targetType: input.targetType,
      targetId: input.targetId,
      targetTitle: input.targetTitle,
      status: "PENDING",
      payloadHash: input.payloadHash,
      signature: null,
      publicKeyId: null,
      verifierId: null,
      verifierName: null,
      verifierTitle: null,
      note: input.note,
      verifiedAt: null,
      createdAt: existingIdx >= 0 ? data.verifications[existingIdx].createdAt : now,
      updatedAt: now,
    };
    if (existingIdx >= 0) data.verifications[existingIdx] = verObj;
    else data.verifications.unshift(verObj);
    this.saveStore(data);
  }

  async applyVerificationDecision(input: VerificationDecisionUpdate): Promise<VerificationRecord> {
    const data = this.ensureStore();
    const existing = data.verifications.find((v) => v.verifyCode === input.verifyCode);
    if (!existing) {
      throw new Error("Không tìm thấy mã xác thực này.");
    }
    const updated: VerificationRecord = {
      ...existing,
      status: input.decision,
      payloadHash: input.payloadHash,
      signature: input.signature,
      publicKeyId: input.publicKeyId,
      verifierId: input.verifierId,
      verifierName: input.verifierName,
      verifierTitle: input.verifierTitle,
      note: input.note,
      verifiedAt: input.verifiedAtIso,
      updatedAt: input.updatedAtIso,
    };

    data.verifications = data.verifications.map((v) =>
      v.verifyCode === input.verifyCode ? updated : v
    );
    if (input.targetType === "PROJECT") {
      data.projects = data.projects.map((p) =>
        p.id === input.targetId ? { ...p, verifyStatus: input.decision } : p
      );
    } else if (input.targetType === "ACHIEVEMENT") {
      data.achievements = data.achievements.map((a) =>
        a.id === input.targetId ? { ...a, verifyStatus: input.decision } : a
      );
    } else if (input.targetType === "ACTIVITY") {
      data.activities = data.activities.map((a) =>
        a.id === input.targetId ? { ...a, verifyStatus: input.decision } : a
      );
    }
    this.saveStore(data);
    return updated;
  }

  async resetFromSeed(bundle: SeedBundle, resetAudit?: AuditEntryInsert): Promise<void> {
    const cloned: SeedBundle = {
      ...bundle,
      auditLogs: [...bundle.auditLogs],
    };
    if (resetAudit) {
      cloned.auditLogs.unshift({
        id: newId("audit"),
        actorId: resetAudit.actorId,
        actorName: resetAudit.actorName,
        actorRole: resetAudit.actorRole,
        action: resetAudit.action,
        target: resetAudit.target,
        detail: resetAudit.detail,
        prevHash: resetAudit.prevHash,
        entryHash: resetAudit.entryHash,
        createdAt: resetAudit.createdAtIso,
      });
    }
    this.saveStore(cloned);
  }
}
