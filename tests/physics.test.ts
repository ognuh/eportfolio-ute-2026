import assert from "node:assert/strict";
import test from "node:test";
import {
  SPRING_PRESETS,
  applyMagneticDetent,
  clampDt,
  gaussianFalloff,
  isSpringSettled,
  multiplyQuat,
  normalizeQuat,
  quatFromAxisAngle,
  slerpQuat,
  stepSpring1D,
  stepSpring2D,
} from "../src/lib/physics";

test("clampDt guards against invalid and large frame deltas", () => {
  assert.equal(clampDt(-1), 0.016);
  assert.equal(clampDt(Number.NaN), 0.016);
  assert.equal(clampDt(0.5, 0.032), 0.032);
  assert.equal(clampDt(0.016), 0.016);
});

test("stepSpring1D converges smoothly toward target and settles", () => {
  let state = { position: 0, velocity: 0 };
  for (let i = 0; i < 120; i++) {
    state = stepSpring1D(state, 100, SPRING_PRESETS.passTilt, 0.016);
  }
  assert.ok(isSpringSettled(state, 100, 0.1, 0.5));
  assert.ok(Math.abs(state.position - 100) < 0.1);
});

test("stepSpring2D moves both axes independently", () => {
  const next = stepSpring2D(
    { x: 0, y: 0, vx: 0, vy: 0 },
    10,
    -5,
    SPRING_PRESETS.magneticSlot,
    0.016
  );
  assert.ok(next.x > 0);
  assert.ok(next.y < 0);
});

test("gaussianFalloff peaks at zero distance and decays smoothly", () => {
  assert.equal(gaussianFalloff(0, 54), 1);
  assert.ok(gaussianFalloff(54, 54) > 0.6 && gaussianFalloff(54, 54) < 0.62);
  assert.ok(gaussianFalloff(200, 54) < 0.01);
});

test("applyMagneticDetent snaps near midpoint and leaves far values intact", () => {
  const near = applyMagneticDetent(50.4, 50, 3.6, 0.72);
  assert.equal(near.value, 50);
  assert.equal(near.snapped, true);

  const far = applyMagneticDetent(72, 50, 3.6, 0.72);
  assert.equal(far.value, 72);
  assert.equal(far.snapped, false);
});

test("quaternion helpers keep unit length and interpolate cleanly", () => {
  const q1 = quatFromAxisAngle([0, 1, 0], Math.PI / 2);
  const q2 = quatFromAxisAngle([1, 0, 0], Math.PI / 4);
  const prod = multiplyQuat(q1, q2);
  assert.ok(Math.abs(Math.hypot(...prod) - 1) < 1e-6);

  const mid = slerpQuat([0, 0, 0, 1], q1, 0.5);
  assert.ok(Math.abs(Math.hypot(...mid) - 1) < 1e-6);
  const norm = normalizeQuat([0, 0, 0, 0]);
  assert.deepEqual(norm, [0, 0, 0, 1]);
});
