// Run: node --test src/utils/slipContent.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../state.js';
import { nearestHospitals } from './nearestHospital.js';
import { slipContent } from './slipContent.js';

const eye = (label, vision, photoAttempts = 1) => ({ photo: { label, score: 0.5 }, photoAttempts, vision });
const person = (lang, right, left, urgentFlags = { pain: false, suddenVisionLoss: false }) => ({
  ...createInitialState({ lang }),
  right,
  left,
  urgentFlags,
});

test('says why, for each eye', () => {
  const s = slipContent(person('en', eye('cataract', 'pass'), eye('clear', 'refer')));
  assert.equal(
    s.why.text,
    'Right eye: the photo showed a possible cataract sign. Left eye: the big letters were hard to see.'
  );
});

test('only names the eye that has a reason, and joins two reasons', () => {
  const s = slipContent(person('en', eye('clear', 'pass'), eye('unsure', 'refer', 2)));
  assert.equal(s.why.text, 'Left eye: the photo was unclear twice and the big letters were hard to see.');
});

test('says "both eyes" when the reason is the same', () => {
  assert.match(slipContent(person('en', eye('clear', 'refer'), eye('clear', 'refer'))).why.text, /^Both eyes:/);
});

test('urgent: the signs, both answers, and go today', () => {
  const none = createInitialState().right;
  const s = slipContent(person('en', none, none, { pain: true, suddenVisionLoss: false }));
  assert.match(s.why.text, /^Eye pain\./);
  assert.deepEqual(s.questions.rows.map((r) => r.answer), ['Yes', 'No']);
  assert.match(s.next.text, /today/);
  const both = slipContent(person('en', none, none, { pain: true, suddenVisionLoss: true }));
  assert.match(both.why.text, /^Eye pain and sudden vision loss\./);
});

test('no missing words, no scores and no percentages, in both languages', () => {
  const none = createInitialState().right;
  for (const lang of ['ne', 'en']) {
    for (const [r, l, flags] of [
      [eye('cataract', 'refer'), eye('unsure', 'pass', 2)],
      [none, none, { pain: true, suddenVisionLoss: true }],
    ]) {
      const s = slipContent(person(lang, r, l, flags), nearestHospitals({ lat: 28.222, lng: 83.98 }, Boolean(flags)));
      const words = JSON.stringify(s);
      assert.doesNotMatch(words, /undefined|null|slip[A-Z]|%|0\.5|०\.५/);
    }
  }
});
