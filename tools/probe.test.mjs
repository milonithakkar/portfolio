// Regression test for the 3D pixel probe.
//
// Why this exists: jsdom has no WebGL, so the main smoke test only ever
// exercises the fallback path and can never catch a bug inside the real
// render path. That gap shipped a bug where hasDrawnPixels() returned false
// on every healthy context and disabled the 3D scene for every visitor.
//
// This test calls the SHIPPED Observatory.prototype.hasDrawnPixels against
// mock WebGL contexts, so the actual source is what gets verified.

import assert from "node:assert/strict";
import { Observatory } from "../js/chip.js";

// A healthy WebGL 2 context, as a real browser provides it.
function healthyGl({ pixel = [200, 180, 160, 255] } = {}) {
  return {
    isContextLost: () => false,
    RGBA: 6408,
    UNSIGNED_BYTE: 5121,
    readPixels: (x, y, w, h, f, t, px) => {
      px[0] = pixel[0]; px[1] = pixel[1]; px[2] = pixel[2]; px[3] = pixel[3];
    }
  };
}

// Builds a minimal object that has just enough of an Observatory to run
// the shipped hasDrawnPixels() implementation.
function fakeObs(gl, { width = 800, height = 600, contextLost = false } = {}) {
  return {
    contextLost,
    visible: true,
    frameErrors: 0,
    renderer: { getContext: () => gl, domElement: { width, height } },
    _frame: () => {}
  };
}

const call = (fake) => Observatory.prototype.hasDrawnPixels.call(fake);
let pass = 0, fail = 0;
function check(name, actual, expected) {
  if (actual === expected) { console.log(`PASS  ${name}  (${actual})`); pass++; }
  else { console.log(`FAIL  ${name}  expected ${expected}, got ${actual}`); fail++; }
}

// --- the regression itself ---
check(
  "healthy WebGL context with bright pixels => probe reports DREW (true)",
  call(fakeObs(healthyGl())),
  true
);

check(
  "healthy context but fully transparent pixels => probe reports NOT drawn (false)",
  call(fakeObs(healthyGl({ pixel: [0, 0, 0, 0] }))),
  false
);

check(
  "context actually lost => probe reports NOT drawn (false)",
  call(fakeObs({ isContextLost: () => true, RGBA: 6408, UNSIGNED_BYTE: 5121, readPixels: () => {} })),
  false
);

check(
  "contextLost flag set => probe reports NOT drawn (false)",
  call(fakeObs(healthyGl(), { contextLost: true })),
  false
);

check(
  "missing context => probe reports NOT drawn (false)",
  call(fakeObs(null)),
  false
);

// Older/odd drivers may not expose isContextLost as a function.
check(
  "context without isContextLost method => still reports DREW (true)",
  call(fakeObs({ RGBA: 6408, UNSIGNED_BYTE: 5121, readPixels: (x, y, w, h, f, t, px) => { px[0] = 200; px[3] = 255; } })),
  true
);

check(
  "zero-sized canvas => probe reports NOT drawn (false)",
  call(fakeObs(healthyGl(), { width: 0, height: 0 })),
  false
);

// The specific mistake that shipped: testing the function reference.
check(
  "isContextLost present as a method does NOT by itself mean 'lost'",
  call(fakeObs(healthyGl())) === true,
  true
);

console.log("----");
console.log(fail === 0 ? `ALL ${pass} PROBE CHECKS PASSED` : `${fail} PROBE CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
