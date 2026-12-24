import test from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { createSeedBundle } from "../src/lib/seed-data";
import { JsonFallbackRepository } from "../src/server/adapters/json-fallback.repository";
import { appendAudit, verifyAuditLogChain } from "../src/server/services/audit.service";
import { authenticateUser } from "../src/server/services/auth.service";

process.env.ALLOW_DEV_FALLBACK_SECRETS = "true";

test("JsonFallbackRepository supports CRUD, hash-chained audit verification, and detects audit tampering", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ep-repo-test-"));
  const storePath = path.join(tmpDir, "store.json");
  const prevAdminEmail = process.env.SEED_ADMIN_EMAIL;
  const prevAdminPass = process.env.SEED_ADMIN_PASSWORD;
  const testEmail = "test-admin@example.test";
  const testPass = crypto.randomBytes(12).toString("hex");
  process.env.SEED_ADMIN_EMAIL = testEmail;
  process.env.SEED_ADMIN_PASSWORD = testPass;

  try {
    const repo = new JsonFallbackRepository({
      primaryPath: storePath,
      fallbackPath: storePath,
      initialBundle: createSeedBundle(),
    });

    const initialChain = await verifyAuditLogChain(repo);
    assert.equal(initialChain.valid, true);
    assert.ok(initialChain.totalEntries >= 1);

    await appendAudit(
      {
        userId: "user-admin",
        email: testEmail,
        fullName: "Phạm Nguyễn Hưng",
        title: "Chủ hồ sơ",
        role: "ADMIN",
      },
      "TEST_ACTION",
      "Unit Test Target",
      "Kiểm thử nối chuỗi SHA-256.",
      repo
    );

    const afterAppend = await verifyAuditLogChain(repo);
    assert.equal(afterAppend.valid, true);
    assert.equal(afterAppend.totalEntries, initialChain.totalEntries + 1);

    // Tamper persisted JSON audit detail to verify broken-chain detection
    const raw = JSON.parse(fs.readFileSync(storePath, "utf8"));
    raw.auditLogs[0].detail = "Đã bị chỉnh sửa trái phép";
    fs.writeFileSync(storePath, JSON.stringify(raw, null, 2), "utf8");

    const reloadedRepo = new JsonFallbackRepository({
      primaryPath: storePath,
      fallbackPath: storePath,
    });
    const brokenChain = await verifyAuditLogChain(reloadedRepo);
    assert.equal(brokenChain.valid, false);
    assert.ok(brokenChain.brokenIds.length >= 1);

    // Auth check against repository adapter
    const validUser = await authenticateUser(testEmail, testPass, repo);
    assert.equal(validUser?.role, "ADMIN");
    const badUser = await authenticateUser(testEmail, "wrong-password-check", repo);
    assert.equal(badUser, null);
  } finally {
    if (prevAdminEmail === undefined) delete process.env.SEED_ADMIN_EMAIL;
    else process.env.SEED_ADMIN_EMAIL = prevAdminEmail;
    if (prevAdminPass === undefined) delete process.env.SEED_ADMIN_PASSWORD;
    else process.env.SEED_ADMIN_PASSWORD = prevAdminPass;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
