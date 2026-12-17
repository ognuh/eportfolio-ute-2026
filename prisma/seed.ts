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

  await prisma.$transaction(
    async (tx) => {
      await tx.revokedToken.deleteMany();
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
        data: bundle.auditLogs.map((log) => ({
          ...log,
          createdAt: new Date(log.createdAt),
        })),
      });
    },
    { timeout: 25000, maxWait: 10000 }
  );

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
