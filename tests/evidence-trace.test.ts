import test from "node:test";
import assert from "node:assert/strict";
import { createSeedBundle } from "../src/lib/seed-data";
import { buildDomainEvidenceMap } from "../src/features/portfolio/utils/evidence-trace";

process.env.ALLOW_DEV_FALLBACK_SECRETS = "true";

test("buildDomainEvidenceMap maps all 6 Circular 02/2025 domains with accurate scores and linked proofs", () => {
  const bundle = createSeedBundle();
  const map = buildDomainEvidenceMap({
    skills: bundle.skills,
    projects: bundle.projects,
    achievements: bundle.achievements,
    activities: bundle.activities,
    verifications: bundle.verifications,
  });

  assert.deepEqual(
    [1, 2, 3, 4, 5, 6].map((c) => map[c].score),
    [3, 4, 6, 6, 6, 7]
  );

  // Domain 4 (Safety) must link to verifiable security projects/certificates
  assert.ok(map[4].projects.length >= 2);
  assert.ok(map[4].verifications.length >= 2);
  assert.ok(map[4].verifiedCount >= 1);

  // Domain 6 (AI Use) must link to VisionArcade or flagship AI-assisted evidence
  assert.ok(map[6].projects.length >= 1);
  assert.ok(map[6].totalEvidenceCount >= 1);
});
