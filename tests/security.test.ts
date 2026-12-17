import test from "node:test";
import assert from "node:assert/strict";
import {
  checkLoginRateLimit,
  isSafePublicHttpUrl,
  recordLoginFailure,
  resetLoginFailures,
} from "../src/lib/security-core";

test("isSafePublicHttpUrl allows valid public URLs and blocks SSRF/dangerous schemes", () => {
  assert.equal(isSafePublicHttpUrl("https://phamhung08.id.vn"), true);
  assert.equal(isSafePublicHttpUrl("https://github.com/ognuh/VisionArcade"), true);

  assert.equal(isSafePublicHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafePublicHttpUrl("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(isSafePublicHttpUrl("http://localhost:3000/admin"), false);
  assert.equal(isSafePublicHttpUrl("http://127.0.0.1:5432"), false);
  assert.equal(isSafePublicHttpUrl("http://169.254.169.254/latest/meta-data/"), false);
  assert.equal(isSafePublicHttpUrl("http://10.0.0.1"), false);
  assert.equal(isSafePublicHttpUrl("http://192.168.1.10"), false);
  assert.equal(isSafePublicHttpUrl("https://user:pass@phamhung08.id.vn"), false);
});

test("login rate limiter locks after 5 consecutive failures and resets cleanly", () => {
  const ip = "203.0.113.42";
  const email = "ratelimit-test@phamhung08.id.vn";
  resetLoginFailures(ip, email);

  for (let i = 0; i < 4; i++) {
    recordLoginFailure(ip, email);
    const status = checkLoginRateLimit(ip, email);
    assert.equal(status.allowed, true);
  }

  recordLoginFailure(ip, email);
  const blocked = checkLoginRateLimit(ip, email);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);

  resetLoginFailures(ip, email);
  const unblocked = checkLoginRateLimit(ip, email);
  assert.equal(unblocked.allowed, true);
});
