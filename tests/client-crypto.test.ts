import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDidDocument,
  buildVerifiableCredentialJsonLd,
  canonicalPayloadForProject,
  computeCanonicalHash,
  signDigestEd25519,
} from "../src/lib/crypto-core";
import { createSeedBundle } from "../src/lib/seed-data";
import { buildPortfolioPassportJsonLd } from "../src/features/cv/types";
import {
  buildCliVerifyCommand,
  buildOfflineProofBundle,
  computeCanonicalHashBrowser,
  computeHashAvalanche,
  computeJwkThumbprintHex,
  verifyEd25519WithWebCrypto,
  verifyOfflineJsonLdDocument,
  type DidPublicKeyJwk,
} from "../src/features/verification/utils/client-crypto";

process.env.ALLOW_DEV_FALLBACK_SECRETS = "true";

test("WebCrypto computeCanonicalHashBrowser matches Node server computeCanonicalHash byte-for-byte", async () => {
  const bundle = createSeedBundle();
  const payload = canonicalPayloadForProject(bundle.projects[0]);

  const serverHash = computeCanonicalHash(payload);
  const browserHash = await computeCanonicalHashBrowser(payload);

  assert.equal(browserHash.length, 64);
  assert.equal(browserHash, serverHash);
});

test("WebCrypto verifyEd25519WithWebCrypto verifies valid server Ed25519 signatures and rejects tampered payloads", async () => {
  const bundle = createSeedBundle();
  const project = bundle.projects[0];
  const payload = canonicalPayloadForProject(project);
  const payloadHash = computeCanonicalHash(payload);
  const verifiedAt = "2026-12-23T08:00:00.000Z";
  const verifierName = "Hội đồng Thẩm định UTE";

  const signed = signDigestEd25519(payloadHash, "UTE-PRJ-2026-01", verifierName, verifiedAt);
  const didDoc = buildDidDocument("phamhung08.id.vn");
  const jwk = didDoc.verificationMethod[0].publicKeyJwk as DidPublicKeyJwk;

  const validMsg = `UTE-PRJ-2026-01|${payloadHash}|${verifierName}|${verifiedAt}`;
  const validOutcome = await verifyEd25519WithWebCrypto({
    message: validMsg,
    signatureB64Url: signed.signature,
    publicKeyJwk: jwk,
  });
  assert.equal(validOutcome.supported, true);
  assert.equal(validOutcome.valid, true);

  const tamperedPayload = { ...payload, resultVi: `${String(payload.resultVi)}!` };
  const tamperedHash = await computeCanonicalHashBrowser(tamperedPayload);
  const tamperedMsg = `UTE-PRJ-2026-01|${tamperedHash}|${verifierName}|${verifiedAt}`;
  const tamperedOutcome = await verifyEd25519WithWebCrypto({
    message: tamperedMsg,
    signatureB64Url: signed.signature,
    publicKeyJwk: jwk,
  });
  assert.equal(tamperedOutcome.supported, true);
  assert.equal(tamperedOutcome.valid, false);
});

test("computeHashAvalanche reports 0% diff for identical digests and strong avalanche for 1-char tamper", async () => {
  const bundle = createSeedBundle();
  const payload = canonicalPayloadForProject(bundle.projects[0]);
  const originalHash = await computeCanonicalHashBrowser(payload);
  const sameDiff = computeHashAvalanche(originalHash, originalHash);
  assert.equal(sameDiff.changedBits, 0);
  assert.equal(sameDiff.changedNibbles, 0);
  assert.equal(sameDiff.avalanchePercent, 0);

  const mutatedHash = await computeCanonicalHashBrowser({
    ...payload,
    resultVi: `${String(payload.resultVi)}!`,
  });
  const tamperDiff = computeHashAvalanche(originalHash, mutatedHash);
  assert.equal(tamperDiff.totalBits, 256);
  assert.ok(tamperDiff.changedBits >= 80, `Expected strong avalanche, got ${tamperDiff.changedBits}`);
  assert.ok(tamperDiff.avalanchePercent >= 30);
});

test("buildCliVerifyCommand strictly sanitizes domain and verifyCode against shell injection", () => {
  const cmd = buildCliVerifyCommand("phamhung08.id.vn;rm -rf /", "UTE-PRJ-2026-01'$(whoami)");
  assert.ok(!cmd.includes(";rm"));
  assert.ok(!cmd.includes("$(whoami)"));
  assert.ok(cmd.includes("https://phamhung08.id.vnrm-rf/.well-known/did.json"));

  const bundle = buildOfflineProofBundle({
    domainName: "phamhung08.id.vn",
    verifyCode: "UTE-PRJ-2026-01",
    credentialJsonLd: { id: "test" },
    canonicalPayload: { ok: true },
  });
  assert.equal(bundle.bundleFormat, "ePortfolio-UTE-2026-OfflineProof/v1");
  assert.equal(bundle.didDocumentUrl, "https://phamhung08.id.vn/.well-known/did.json");
});

test("verifyOfflineJsonLdDocument verifies valid OfflineProof/v1 bundles and detects 1-char tampering", async () => {
  const seed = createSeedBundle();
  const project = seed.projects[0];
  const ver = seed.verifications.find((v) => v.verifyCode === project.verifyCode)!;
  const canonicalPayload = canonicalPayloadForProject(project);
  const vc = buildVerifiableCredentialJsonLd(ver, seed.profile.fullName, seed.profile.domainName);
  const offlineBundle = buildOfflineProofBundle({
    domainName: seed.profile.domainName,
    verifyCode: ver.verifyCode,
    credentialJsonLd: vc,
    canonicalPayload,
  });

  const didDoc = buildDidDocument(seed.profile.domainName);
  const jwk = didDoc.verificationMethod[0].publicKeyJwk as DidPublicKeyJwk;

  const thumbprint = await computeJwkThumbprintHex(jwk);
  assert.equal(thumbprint.length, 64);

  const validReport = await verifyOfflineJsonLdDocument(JSON.stringify(offlineBundle), jwk);
  assert.equal(validReport.ok, true);
  assert.equal(validReport.kind, "offline-bundle");
  assert.equal(validReport.items[0]?.state, "VALID");
  assert.equal(validReport.items[0]?.hashMatches, true);
  assert.equal(validReport.items[0]?.signatureValid, true);

  // Tamper 1 char inside canonicalPayload
  const tamperedBundle = {
    ...offlineBundle,
    canonicalPayload: {
      ...canonicalPayload,
      resultVi: `${String(canonicalPayload.resultVi)}!`,
    },
  };
  const tamperedReport = await verifyOfflineJsonLdDocument(JSON.stringify(tamperedBundle), jwk);
  assert.equal(tamperedReport.ok, false);
  assert.equal(tamperedReport.items[0]?.state, "TAMPERED");
  assert.equal(tamperedReport.items[0]?.hashMatches, false);
  assert.ok((tamperedReport.items[0]?.avalanche?.changedBits || 0) >= 60);
});

test("verifyOfflineJsonLdDocument verifies DigitalCompetencyPassport from /cv and catches tampered signature", async () => {
  const seed = createSeedBundle();
  const passport = buildPortfolioPassportJsonLd({
    ...seed,
    auditLogs: [],
    storageEngine: "local-dev-json",
  });
  const didDoc = buildDidDocument(seed.profile.domainName);
  const jwk = didDoc.verificationMethod[0].publicKeyJwk as DidPublicKeyJwk;

  const validPassport = await verifyOfflineJsonLdDocument(JSON.stringify(passport), jwk);
  assert.equal(validPassport.ok, true);
  assert.equal(validPassport.kind, "portfolio-passport");
  assert.ok(validPassport.items.length >= 2);
  assert.ok(validPassport.items.every((item) => item.state === "VALID"));

  // Tamper one payloadSha256 inside passport
  const tamperedPassport = structuredClone(passport);
  tamperedPassport.verifiableCredentials[0].payloadSha256 =
    tamperedPassport.verifiableCredentials[0].payloadSha256.replace(/^./, (ch) =>
      ch === "a" ? "b" : "a"
    );
  const tamperedReport = await verifyOfflineJsonLdDocument(
    JSON.stringify(tamperedPassport),
    jwk
  );
  assert.equal(tamperedReport.ok, false);
  assert.equal(tamperedReport.items[0]?.state, "TAMPERED");

  // Malformed JSON handled safely
  const badJson = await verifyOfflineJsonLdDocument("{broken-json", jwk);
  assert.equal(badJson.ok, false);
  assert.equal(badJson.kind, "invalid");
});
