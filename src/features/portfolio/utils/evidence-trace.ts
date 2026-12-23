import {
  DIGITAL_DOMAINS,
  type AchievementRecord,
  type ActivityRecord,
  type PortfolioSnapshot,
  type ProjectRecord,
  type SkillRecord,
  type VerificationRecord,
} from "@/types/portfolio";

export interface DomainEvidenceSummary {
  domainCode: number;
  score: number;
  skills: SkillRecord[];
  projects: ProjectRecord[];
  achievements: AchievementRecord[];
  activities: ActivityRecord[];
  verifications: VerificationRecord[];
  verifiedCount: number;
  totalEvidenceCount: number;
}

function inferActivityDomainCodes(activity: ActivityRecord): number[] {
  const hay = `${activity.category} ${activity.titleVi} ${activity.summaryVi}`.toLowerCase();
  const codes = new Set<number>();
  if (hay.includes("an toàn") || hay.includes("bảo mật") || hay.includes("ed25519") || hay.includes("ctf")) {
    codes.add(4);
  }
  if (hay.includes("ai") || hay.includes("mediapipe") || hay.includes("llm")) {
    codes.add(6);
  }
  if (hay.includes("hợp tác") || hay.includes("nhóm") || hay.includes("ute") || hay.includes("vnnic") || hay.includes("id.vn")) {
    codes.add(2);
  }
  if (hay.includes("thiết kế") || hay.includes("web") || hay.includes("portfolio") || hay.includes("next.js")) {
    codes.add(3);
  }
  if (hay.includes("dữ liệu") || hay.includes("postgres") || hay.includes("prisma")) {
    codes.add(1);
  }
  if (hay.includes("giải quyết") || hay.includes("kiểm thử") || hay.includes("kỹ thuật")) {
    codes.add(5);
  }
  if (codes.size === 0) {
    codes.add(2);
    codes.add(5);
  }
  return Array.from(codes);
}

export function buildDomainEvidenceMap(
  snapshot: Pick<
    PortfolioSnapshot,
    "skills" | "projects" | "achievements" | "activities" | "verifications"
  >
): Record<number, DomainEvidenceSummary> {
  const verByCode = new Map<string, VerificationRecord>();
  for (const v of snapshot.verifications) {
    verByCode.set(v.verifyCode, v);
  }

  const result: Record<number, DomainEvidenceSummary> = {};

  for (const domain of DIGITAL_DOMAINS) {
    const code = domain.code;
    const skills = snapshot.skills.filter((s) => s.domainCode === code);
    const score = skills.length ? Math.max(...skills.map((s) => s.proficiency)) : 0;
    const projects = snapshot.projects.filter((p) => p.domainCodes.includes(code));
    const achievements = snapshot.achievements.filter((a) => a.domainCode === code);
    const activities = snapshot.activities.filter((act) =>
      inferActivityDomainCodes(act).includes(code)
    );

    const linkedCodes = new Set<string>();
    for (const p of projects) {
      if (p.verifyCode) linkedCodes.add(p.verifyCode);
    }
    for (const a of achievements) {
      if (a.verifyCode) linkedCodes.add(a.verifyCode);
    }
    for (const act of activities) {
      if (act.verifyCode) linkedCodes.add(act.verifyCode);
    }

    const verifications: VerificationRecord[] = [];
    for (const vc of linkedCodes) {
      const found = verByCode.get(vc);
      if (found) verifications.push(found);
    }

    const verifiedCount = verifications.filter((v) => v.status === "VERIFIED").length;
    const totalEvidenceCount = projects.length + achievements.length + activities.length;

    result[code] = {
      domainCode: code,
      score,
      skills,
      projects,
      achievements,
      activities,
      verifications,
      verifiedCount,
      totalEvidenceCount,
    };
  }

  return result;
}
