import test from "node:test";
import assert from "node:assert/strict";
import { createSeedBundle } from "../src/lib/seed-data";

process.env.ALLOW_DEV_FALLBACK_SECRETS = "true";

test("createSeedBundle preserves immutable candidate profile, 6 Circular 02/2025 domains, and 3 real projects", () => {
  const bundle = createSeedBundle();

  assert.equal(bundle.profile.fullName, "Phạm Nguyễn Hưng");
  assert.equal(bundle.profile.studentId, "26115053126321");
  assert.equal(bundle.profile.className, "26T3");
  assert.equal(bundle.profile.domainName, "phamhung08.id.vn");

  assert.equal(bundle.projects.length, 3);
  assert.deepEqual(
    bundle.projects.map((p) => p.verifyCode),
    ["UTE-PRJ-2026-01", "UTE-PRJ-2026-02", "UTE-PRJ-2026-03"]
  );

  const expectedMaxByDomain: Record<number, number> = {
    1: 4,
    2: 4,
    3: 5,
    4: 6,
    5: 5,
    6: 5,
  };
  for (let d = 1; d <= 6; d++) {
    const domainSkills = bundle.skills.filter((s) => s.domainCode === d);
    assert.ok(domainSkills.length > 0, `Domain ${d} should have skills`);
    const maxScore = Math.max(...domainSkills.map((s) => s.proficiency));
    assert.equal(maxScore, expectedMaxByDomain[d]);
  }
});

test("createSeedBundle text contains zero AI-slop glyphs or sensitive personal IDs", () => {
  const bundle = createSeedBundle();
  const serialized = JSON.stringify({
    profile: bundle.profile,
    educations: bundle.educations,
    skills: bundle.skills,
    projects: bundle.projects,
    achievements: bundle.achievements,
    activities: bundle.activities,
    posts: bundle.posts,
  });

  assert.equal(/[\u2014\u2013\u00B7\u2022]/.test(serialized), false);
  assert.equal(/\b0\d{11}\b/.test(serialized), false);
});
