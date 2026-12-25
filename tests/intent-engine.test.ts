import assert from "node:assert/strict";
import test from "node:test";
import {
  applyIntentSignal,
  getLensDisplayMeta,
  inferInitialLensScores,
  parseLensParam,
  resolveWinningLens,
} from "../src/features/personalization/intent-engine";

test("parseLensParam handles aliases cleanly", () => {
  assert.equal(parseLensParam("judge"), "JUDGE");
  assert.equal(parseLensParam("bgk"), "JUDGE");
  assert.equal(parseLensParam("hr"), "RECRUITER");
  assert.equal(parseLensParam("dev"), "ENGINEER");
  assert.equal(parseLensParam("unknown"), null);
});

test("inferInitialLensScores prioritizes explicit URL lens param and referrer hints", () => {
  const fromParam = inferInitialLensScores("recruiter", "https://github.com/ognuh");
  assert.equal(resolveWinningLens(fromParam), "RECRUITER");

  const fromGithub = inferInitialLensScores(null, "https://github.com/ognuh/eportfolio-ute-2026");
  assert.equal(resolveWinningLens(fromGithub), "ENGINEER");

  const fromLinkedin = inferInitialLensScores(null, "https://www.linkedin.com/");
  assert.equal(resolveWinningLens(fromLinkedin), "RECRUITER");
});

test("applyIntentSignal shifts winning lens dynamically during session", () => {
  let scores = inferInitialLensScores(null, null);
  assert.equal(resolveWinningLens(scores), "JUDGE");

  scores = applyIntentSignal(scores, "copy_email");
  scores = applyIntentSignal(scores, "open_cv");
  assert.equal(resolveWinningLens(scores), "RECRUITER");

  scores = applyIntentSignal(scores, "open_stage_lab");
  scores = applyIntentSignal(scores, "open_architecture");
  scores = applyIntentSignal(scores, "read_post");
  assert.equal(resolveWinningLens(scores), "ENGINEER");
});

test("getLensDisplayMeta returns valid CTAs and CV presets for each lens", () => {
  assert.equal(getLensDisplayMeta("JUDGE", "vi").primaryCta.href, "/verify");
  assert.equal(getLensDisplayMeta("RECRUITER", "vi").cvPreset.template, "ats");
  assert.equal(getLensDisplayMeta("ENGINEER", "en").cvPreset.template, "architectural");
});
