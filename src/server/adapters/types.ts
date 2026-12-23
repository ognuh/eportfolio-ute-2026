import type {
  AchievementRecord,
  ActivityRecord,
  AuditLogRecord,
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
import type { SeedBundle } from "@/lib/seed-data";

export interface SiteChromeMeta {
  fullName: string;
  domainName: string;
  storageEngine: "postgresql" | "local-dev-json";
}

export interface StorageHealthResult {
  storageEngine: "postgresql" | "local-dev-json";
  postgresConfigured: boolean;
  domain: string;
}

export interface AuditEntryInsert {
  actorId: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  detail: string;
  prevHash: string;
  entryHash: string;
  createdAtIso: string;
}

export interface PendingVerificationUpsert {
  verifyCode: string;
  targetType: EvidenceTargetType;
  targetId: string;
  targetTitle: string;
  payloadHash: string;
  note: string;
}

export interface VerificationDecisionUpdate {
  verifyCode: string;
  targetType: EvidenceTargetType;
  targetId: string;
  decision: "VERIFIED" | "REJECTED";
  payloadHash: string;
  signature: string | null;
  publicKeyId: string | null;
  verifierId: string;
  verifierName: string;
  verifierTitle: string;
  note: string;
  verifiedAtIso: string | null;
  updatedAtIso: string;
}

export interface PortfolioRepository {
  readonly engine: "postgresql" | "local-dev-json";

  getSiteChromeMeta(): Promise<SiteChromeMeta>;
  checkHealth(): Promise<StorageHealthResult>;
  getSnapshot(): Promise<PortfolioSnapshot>;

  findUserByEmail(normalizedEmail: string): Promise<UserRecord | null>;

  getLatestAuditHash(): Promise<string>;
  appendAuditEntry(entry: AuditEntryInsert): Promise<void>;
  getOrderedAuditLogs(): Promise<AuditLogRecord[]>;

  updateProfile(patch: Partial<Omit<ProfileRecord, "id">>): Promise<ProfileRecord>;

  upsertEducation(input: Omit<EducationRecord, "id"> & { id?: string }): Promise<EducationRecord>;
  deleteEducation(id: string): Promise<void>;

  upsertSkill(input: Omit<SkillRecord, "id"> & { id?: string }): Promise<SkillRecord>;
  deleteSkill(id: string): Promise<void>;

  findProjectById(id: string): Promise<ProjectRecord | null>;
  saveProject(
    fields: Omit<ProjectRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<ProjectRecord>;
  deleteProject(id: string): Promise<void>;

  findAchievementById(id: string): Promise<AchievementRecord | null>;
  saveAchievement(
    fields: Omit<AchievementRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<AchievementRecord>;
  deleteAchievement(id: string): Promise<void>;

  findActivityById(id: string): Promise<ActivityRecord | null>;
  saveActivity(
    fields: Omit<ActivityRecord, "id" | "verifyStatus" | "verifyCode"> & {
      id?: string;
      verifyStatus: VerificationStatus;
      verifyCode: string | null;
    }
  ): Promise<ActivityRecord>;
  deleteActivity(id: string): Promise<void>;

  upsertPost(input: Omit<PostRecord, "id"> & { id?: string }): Promise<PostRecord>;
  deletePost(id: string): Promise<void>;

  upsertPendingVerification(input: PendingVerificationUpsert): Promise<void>;
  applyVerificationDecision(input: VerificationDecisionUpdate): Promise<VerificationRecord>;

  resetFromSeed(bundle: SeedBundle, resetAudit?: AuditEntryInsert): Promise<void>;
}
