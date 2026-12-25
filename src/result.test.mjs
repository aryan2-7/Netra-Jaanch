/**
 * Standalone unit tests for src/result.js (run once Node.js is installed):
 *   node --test src/result.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateScreening,
  needsPhotoRetake,
  isEyePhotoFinalized,
  shouldShowResult,
  computeIsFake,
  URGENT_FLAG_KEYS,
} from './result.js';
import { t } from './i18n.js';
import { createInitialState, screeningReducer } from './state.js';

const baseFlags = { pain: false, suddenVisionLoss: false };

function makeEye(overrides = {}) {
  return {
    photo: { label: 'clear', score: 0.1 },
    photoAttempts: 1,
    vision: 'pass',
    photoSource: 'real',
    visionSource: 'real',
    ...overrides,
  };
}

test('both eyes clear + pass -> no_refer, isFake false when real', () => {
  const s = { useMockData: false, urgentFlags: baseFlags, right: makeEye(), left: makeEye() };
  const res = evaluateScreening(s);
  assert.equal(res.status, 'no_refer');
  assert.equal(res.refer, false);
  assert.equal(res.canShowResult, true);
  assert.equal(computeIsFake(s), false);
});

test('urgent flag overrides everything and skips tests', () => {
  const s = {
    useMockData: false,
    urgentFlags: { ...baseFlags, pain: true },
    right: { photo: null, photoAttempts: 0, vision: null },
    left: { photo: null, photoAttempts: 0, vision: null },
  };
  const res = evaluateScreening(s);
  assert.equal(res.status, 'go_now');
  assert.equal(res.urgent, true);
  assert.equal(res.refer, true);
  assert.equal(shouldShowResult(s), true);
});

test('clear photo NEVER cancels failed vision test', () => {
  const s = {
    useMockData: false,
    urgentFlags: baseFlags,
    right: makeEye({ photo: { label: 'clear', score: 0.05 }, vision: 'refer' }),
    left: makeEye(),
  };
  const res = evaluateScreening(s);
  assert.equal(res.status, 'refer');
  assert.equal(res.refer, true);
  assert.equal(res.rightDecision, 'refer');
});

test('pass vision NEVER cancels cataract photo', () => {
  const s = {
    useMockData: false,
    urgentFlags: baseFlags,
    right: makeEye(),
    left: makeEye({ photo: { label: 'cataract', score: 0.9 }, vision: 'pass' }),
  };
  const res = evaluateScreening(s);
  assert.equal(res.status, 'refer');
  assert.equal(res.refer, true);
  assert.equal(res.leftDecision, 'refer');
});

test('1st unsure photo requests retake and blocks result', () => {
  const eye = makeEye({ photo: { label: 'unsure', score: 0.5 }, photoAttempts: 1 });
  assert.equal(needsPhotoRetake(eye), true);
  assert.equal(isEyePhotoFinalized(eye), false);
  const s = { useMockData: false, urgentFlags: baseFlags, right: eye, left: makeEye() };
  assert.equal(shouldShowResult(s), false);
  assert.equal(evaluateScreening(s).status, 'incomplete');
});

test('2nd unsure photo finalizes and triggers refer', () => {
  const eye = makeEye({ photo: { label: 'unsure', score: 0.52 }, photoAttempts: 2 });
  assert.equal(needsPhotoRetake(eye), false);
  assert.equal(isEyePhotoFinalized(eye), true);
  const s = { useMockData: false, urgentFlags: baseFlags, right: eye, left: makeEye() };
  const res = evaluateScreening(s);
  assert.equal(res.status, 'refer');
  assert.equal(res.refer, true);
  assert.equal(res.rightDecision, 'refer');
});

test('null photo or null vision keeps status incomplete', () => {
  const s = {
    useMockData: false,
    urgentFlags: baseFlags,
    right: makeEye({ photo: null, photoAttempts: 0 }),
    left: makeEye(),
  };
  assert.equal(shouldShowResult(s), false);
  assert.equal(evaluateScreening(s).status, 'incomplete');
});

test('isFake stays true if even one eye value is mock', () => {
  const s = {
    useMockData: false,
    urgentFlags: baseFlags,
    right: makeEye({ photoSource: 'mock' }),
    left: makeEye({ photoSource: 'real', visionSource: 'real' }),
  };
  assert.equal(computeIsFake(s), true);
});

test('there are two urgent questions, with words in both languages', () => {
  assert.deepEqual(URGENT_FLAG_KEYS, ['pain', 'suddenVisionLoss']);
  assert.deepEqual(Object.keys(createInitialState().urgentFlags), [...URGENT_FLAG_KEYS]);
  const signs = {
    ne: [['दुखेको'], ['एक्कासी']],
    en: [['painful'], ['suddenly']],
  };
  for (const lang of ['ne', 'en']) {
    URGENT_FLAG_KEYS.forEach((key, i) => {
      for (const word of signs[lang][i]) {
        assert.ok(t(lang, `urgentFlags.${key}.question`).includes(word), `${lang} ${key} ${word}`);
      }
      for (const part of ['label', 'hint']) {
        const path = `urgentFlags.${key}.${part}`;
        assert.ok(t(lang, path) && t(lang, path) !== path, `${lang} ${path}`);
      }
    });
  }
});

test('a YES to either question goes to the hospital screen, two NOs go to the photo', () => {
  for (const [first, second] of [[true, false], [false, true], [true, true], [false, false]]) {
    let s = createInitialState();
    s = screeningReducer(s, { type: 'SET_URGENT_FLAG', key: URGENT_FLAG_KEYS[0], value: first });
    s = screeningReducer(s, { type: 'SET_URGENT_FLAG', key: URGENT_FLAG_KEYS[1], value: second });
    s = screeningReducer(s, { type: 'SUBMIT_QUESTIONS' });
    assert.equal(s.step, first || second ? 'go_now' : 'photo');
    assert.equal(evaluateScreening(s).status, first || second ? 'go_now' : 'incomplete');
  }
});
