import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDidDocument,
  buildVerifiableCredentialJsonLd,
  canonicalPayloadForProject,
  computeAuditEntryHash,
  computeCanonicalHash,
  signDigestEd25519,
  verifyEd25519Proof,
} from "../src/lib/crypto-core";
import type { ProjectRecord, VerificationRecord } from "../src/types/portfolio";

process.env.ALLOW_DEV_FALLBACK_SECRETS = "true";

const sampleProject: ProjectRecord = {
  id: "prj-test-1",
  slug: "eportfolio-verifiable-identity",
  titleVi: "e-Portfolio Định danh số có Chữ ký Mật mã (.id.vn)",
  titleEn: "Verifiable Identity e-Portfolio (.id.vn)",
  period: "2026",
  problemVi: "Minh chứng trên CV trực tuyến dễ bị chỉnh sửa tùy tiện.",
  problemEn: "Online CV claims are easy to alter.",
  roleVi: "Thiết kế Next.js 15, Prisma và ký số Ed25519.",
  roleEn: "Built Next.js 15, Prisma and Ed25519 verification.",
  tools: ["Next.js 15", "Prisma", "Ed25519"],
  resultVi: "Chạy thực tế trên phamhung08.id.vn.",
  resultEn: "Running live on phamhung08.id.vn.",
  repoUrl: "https://github.com/ognuh/eportfolio-ute-2026",
  demoUrl: "https://phamhung08.id.vn",
  evidenceUrl: "https://phamhung08.id.vn",
  domainCodes: [1, 4, 6],
  featured: true,
  isPlaceholder: false,
  verifyCode: "UTE-PRJ-2026-01",
  verifyStatus: "VERIFIED",
};

test("computeCanonicalHash is deterministic regardless of key insertion order", () => {
  const hashA = computeCanonicalHash({ a: 1, b: "ute", nested: { x: true, y: 2 } });
  const hashB = computeCanonicalHash({ nested: { y: 2, x: true }, b: "ute", a: 1 });
  assert.equal(hashA.length, 64);
  assert.equal(hashA, hashB);
});

test("signDigestEd25519 and verifyEd25519Proof detect VALID, data tamper, and signature tamper", () => {
  const liveHash = computeCanonicalHash(canonicalPayloadForProject(sampleProject));
  const verifiedAt = "2026-12-17T03:00:00.000Z";
  const signed = signDigestEd25519(
    liveHash,
    "UTE-PRJ-2026-01",
    "Giảng viên Xác thực",
    verifiedAt
  );

  const verification: VerificationRecord = {
    id: "ver-1",
    verifyCode: "UTE-PRJ-2026-01",
    targetType: "PROJECT",
    targetId: sampleProject.id,
    targetTitle: sampleProject.titleVi,
    payloadHash: liveHash,
    signature: signed.signature,
    publicKeyId: signed.publicKeyId,
    verifierId: "verifier-1",
    verifierName: "Giảng viên Xác thực",
    verifierTitle: "Verifier",
    status: "VERIFIED",
    note: "OK",
    verifiedAt,
    createdAt: verifiedAt,
    updatedAt: verifiedAt,
  };

  const validRes = verifyEd25519Proof(verification, liveHash);
  assert.equal(validRes.integrityState, "VALID");
  assert.equal(validRes.hashMatches, true);
  assert.equal(validRes.signatureValid, true);

  const tamperedProject = {
    ...sampleProject,
    resultVi: "Chạy thực tế trên phamhung08.id.vn!",
  };
  const tamperedHash = computeCanonicalHash(canonicalPayloadForProject(tamperedProject));
  const dataTamperRes = verifyEd25519Proof(verification, tamperedHash);
  assert.equal(dataTamperRes.integrityState, "TAMPERED");
  assert.equal(dataTamperRes.hashMatches, false);

  const badSigVerification: VerificationRecord = {
    ...verification,
    signature: `${signed.signature.slice(0, -4)}AAAA`,
  };
  const sigTamperRes = verifyEd25519Proof(badSigVerification, liveHash);
  assert.equal(sigTamperRes.integrityState, "TAMPERED");
  assert.equal(sigTamperRes.signatureValid, false);
});

test("buildDidDocument and buildVerifiableCredentialJsonLd follow W3C DID + Ed25519 schema", () => {
  const didDoc = buildDidDocument("phamhung08.id.vn");
  assert.equal(didDoc.id, "did:web:phamhung08.id.vn");
  assert.equal(didDoc.verificationMethod[0].type, "JsonWebKey2020");
  assert.equal(didDoc.verificationMethod[0].publicKeyJwk.crv, "Ed25519");

  const payloadHash = computeCanonicalHash(canonicalPayloadForProject(sampleProject));
  const verifiedAt = "2026-12-17T03:00:00.000Z";
  const signed = signDigestEd25519(payloadHash, "UTE-PRJ-2026-01", "Verifier", verifiedAt);
  const vc = buildVerifiableCredentialJsonLd(
    {
      id: "ver-vc",
      verifyCode: "UTE-PRJ-2026-01",
      targetType: "PROJECT",
      targetId: sampleProject.id,
      targetTitle: sampleProject.titleVi,
      payloadHash,
      signature: signed.signature,
      publicKeyId: signed.publicKeyId,
      verifierId: "verifier-1",
      verifierName: "Verifier",
      verifierTitle: "Reviewer",
      status: "VERIFIED",
      note: "Checked",
      verifiedAt,
      createdAt: verifiedAt,
      updatedAt: verifiedAt,
    },
    "Phạm Nguyễn Hưng",
    "phamhung08.id.vn"
  );
  assert.ok(Array.isArray(vc["@context"]));
  assert.equal(vc.proof?.type, "Ed25519Signature2020");
});

test("computeAuditEntryHash chains entries so altering history breaks subsequent hashes", () => {
  const h1 = computeAuditEntryHash({
    prevHash: "GENESIS",
    action: "SEED_RESET",
    actorRole: "SYSTEM",
    actorName: "Seeder",
    target: "SYSTEM",
    detail: "Init",
    createdAtIso: "2026-12-17T00:00:00.000Z",
  });
  const h2 = computeAuditEntryHash({
    prevHash: h1,
    action: "VERIFY",
    actorRole: "VERIFIER",
    actorName: "Tester",
    target: "UTE-PRJ-2026-01",
    detail: "Signed",
    createdAtIso: "2026-12-17T00:01:00.000Z",
  });

  const h1Tampered = computeAuditEntryHash({
    prevHash: "GENESIS",
    action: "SEED_RESET",
    actorRole: "SYSTEM",
    actorName: "Seeder",
    target: "SYSTEM",
    detail: "Edited",
    createdAtIso: "2026-12-17T00:00:00.000Z",
  });
  const h2Rechained = computeAuditEntryHash({
    prevHash: h1Tampered,
    action: "VERIFY",
    actorRole: "VERIFIER",
    actorName: "Tester",
    target: "UTE-PRJ-2026-01",
    detail: "Signed",
    createdAtIso: "2026-12-17T00:01:00.000Z",
  });

  assert.notEqual(h1, h1Tampered);
  assert.notEqual(h2, h2Rechained);
});
