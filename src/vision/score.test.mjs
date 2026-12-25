// Run: node --test src/vision/score.test.mjs
import test from 'node:test';  // Node's own test tool
import assert from 'node:assert/strict';  // checks that two things are equal
import { getVisionResult, nextLevel } from './score.js';  // the rules we are checking

// `correct` right answers out of 5 at one size.
const five = (level, correct) =>
  Array.from({ length: 5 }, (_, i) => ({
    level,
    shown: 'up',
    given: i < correct ? 'up' : 'cannot-see',  // the first ones right, the rest wrong
  }));

// Check 1: the order of sizes
test('starts at 6/60, then goes to 6/18 after 4 of 5', () => {
  assert.equal(nextLevel([]).name, '6/60');
  assert.equal(nextLevel(five('6/60', 4)).name, '6/18');
});

// Check 2: failing the big E
test('stops after failing 6/60, and refers', () => {
  const answers = five('6/60', 3);
  assert.equal(nextLevel(answers), null);
  assert.deepEqual(getVisionResult(answers), { smallest: 'worse than 6/60', pass: false });
});

// Check 3: changing the cut-off changes the result
test('sees 6/60 but not 6/18: the cut-off decides', () => {
  const answers = [...five('6/60', 5), ...five('6/18', 3)];
  assert.deepEqual(getVisionResult(answers, '6/60'), { smallest: '6/60', pass: true });
  assert.deepEqual(getVisionResult(answers, '6/18'), { smallest: '6/60', pass: false });
});

// Check 4: good sight passes
test('sees both sizes: pass at either cut-off', () => {
  const answers = [...five('6/60', 4), ...five('6/18', 4)];
  assert.deepEqual(getVisionResult(answers, '6/60'), { smallest: '6/18', pass: true });
  assert.deepEqual(getVisionResult(answers, '6/18'), { smallest: '6/18', pass: true });
});

// Check 5: stopping early gives no result
test('an unfinished test is null, never a pass', () => {
  assert.equal(getVisionResult([]), null);
  assert.equal(getVisionResult(five('6/60', 5)), null);
  assert.equal(getVisionResult([...five('6/60', 5), ...five('6/18', 5).slice(0, 4)]), null);
});
