import { PrismaClient } from "@prisma/client";
import { createSeedBundle } from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  const existingProfile = await prisma.profile.findUnique({
    where: { id: "primary" },
  });

  if (existingProfile) {
    console.log("[seed] Database already contains e-Portfolio data. Skipping seed.");
    return;
  }

  const bundle = createSeedBundle();

  await prisma.$transaction(async (tx) => {
    for (const u of bundle.users) {
      await tx.user.create({ data: u });
    }
    await tx.profile.create({ data: bundle.profile });
    for (const e of bundle.educations) {
      await tx.education.create({ data: e });
    }
    for (const s of bundle.skills) {
      await tx.skill.create({ data: s });
    }
    for (const p of bundle.projects) {
      await tx.project.create({ data: p });
    }
    for (const a of bundle.achievements) {
      await tx.achievement.create({ data: a });
    }
    for (const act of bundle.activities) {
      await tx.activity.create({ data: act });
    }
    for (const post of bundle.posts) {
      await tx.post.create({ data: post });
    }
    for (const v of bundle.verifications) {
      await tx.verification.create({
        data: {
          ...v,
          verifiedAt: v.verifiedAt ? new Date(v.verifiedAt) : null,
          createdAt: new Date(v.createdAt),
          updatedAt: new Date(v.updatedAt),
        },
      });
    }
    for (const log of bundle.auditLogs) {
      await tx.auditLog.create({
        data: {
          ...log,
          createdAt: new Date(log.createdAt),
        },
      });
    }
  });

  console.log("[seed] Seeded initial e-Portfolio 2026 records successfully.");
}

main()
  .catch((err) => {
    console.error("[seed] Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
