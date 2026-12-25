/**
 * Netra Jaanch — Single Source of Truth for ALL Referral Rules
 *
 * All referral decisions live ONLY in this file (no duplicated rules in screens or state.js).
 *
 * Team rules enforced here:
 *   1. Urgent flag (pain, redness, injury, suddenVisionLoss) -> immediate "go_now", skips tests.
 *   2. Left and right mean the PERSON's left and right eyes (not the screen's).
 *   3. `null` means not tested yet. Do NOT show a final result until BOTH eyes have a
 *      finalized photo result AND a vision result (unless urgent).
 *   4. "unsure" retake rule:
 *        - 1st "unsure" photo on an eye -> ask for ONE more photo (not finalized yet).
 *        - 2nd "unsure" photo on the same eye -> finalized, triggers REFER.
 *   5. Either test can refer:
 *        - A "clear" photo NEVER cancels a "refer" vision test.
 *        - A "pass" vision test NEVER cancels a "cataract" or 2nd "unsure" photo.
 *   6. If the model throws an error, `photo` stays `null` (never default to "clear").
 *   7. `isFake` is `false` ONLY when every recorded value is real.
 */

export const MAX_UNSURE_ATTEMPTS = 2;

export const URGENT_FLAG_KEYS = /** @type {const} */ ([
  'pain',
  'redness',
  'injury',
  'suddenVisionLoss',
]);

/**
 * Returns true if any urgent red-flag symptom is YES.
 */
export function isUrgent(state) {
  return URGENT_FLAG_KEYS.some((key) => Boolean(state?.urgentFlags?.[key]));
}

/**
 * True when an eye received 'unsure' once and still needs ONE retake photo.
 * After 2 unsure attempts, it stops asking and becomes a referral.
 */
export function needsPhotoRetake(eye) {
  if (!eye?.photo) return false;
  return eye.photo.label === 'unsure' && (eye.photoAttempts ?? 0) < MAX_UNSURE_ATTEMPTS;
}

/**
 * True when an eye has a final photo decision ('clear', 'cataract', or 2nd 'unsure').
 */
export function isEyePhotoFinalized(eye) {
  if (!eye?.photo) return false;
  if (eye.photo.label === 'clear' || eye.photo.label === 'cataract') return true;
  if (eye.photo.label === 'unsure') return (eye.photoAttempts ?? 0) >= MAX_UNSURE_ATTEMPTS;
  return false;
}

/**
 * True when an eye has both a finalized photo result and a vision test result.
 */
export function isEyeComplete(eye) {
  return isEyePhotoFinalized(eye) && (eye?.vision === 'pass' || eye?.vision === 'refer');
}

/**
 * True when BOTH person's right and left eyes have finalized photos.
 */
export function areBothPhotosFinalized(state) {
  return isEyePhotoFinalized(state?.right) && isEyePhotoFinalized(state?.left);
}

/**
 * True when BOTH person's right and left eyes have vision results.
 */
export function areBothVisionsComplete(state) {
  const r = state?.right?.vision;
  const l = state?.left?.vision;
  return (r === 'pass' || r === 'refer') && (l === 'pass' || l === 'refer');
}

/**
 * True when BOTH person's right and left eyes have completed photo + vision checks.
 */
export function areBothEyesComplete(state) {
  return isEyeComplete(state?.right) && isEyeComplete(state?.left);
}

/**
 * Do NOT show a screening result until both eyes are complete (exception: urgent).
 */
export function shouldShowResult(state) {
  return isUrgent(state) || areBothEyesComplete(state);
}

/**
 * Evaluates a single eye independently.
 * Returns: 'incomplete' | 'retake' | 'refer' | 'pass'
 */
export function getEyeDecision(eye) {
  if (!eye?.photo) return 'incomplete';
  if (needsPhotoRetake(eye)) return 'retake';
  if (eye.vision !== 'pass' && eye.vision !== 'refer') return 'incomplete';

  // Either test can refer — clear photo never cancels failed vision test.
  if (eye.photo.label === 'cataract') return 'refer';
  if (eye.photo.label === 'unsure' && (eye.photoAttempts ?? 0) >= MAX_UNSURE_ATTEMPTS) {
    return 'refer';
  }
  if (eye.vision === 'refer') return 'refer';

  return 'pass';
}

/**
 * Single referral decision function used by state.js, ResultScreen, SlipScreen, and slipCanvas.
 *
 * Returns:
 * {
 *   status: 'go_now' | 'refer' | 'no_refer' | 'incomplete',
 *   urgent: boolean,
 *   refer: boolean,
 *   canShowResult: boolean,
 *   rightDecision: 'incomplete' | 'retake' | 'refer' | 'pass',
 *   leftDecision: 'incomplete' | 'retake' | 'refer' | 'pass',
 *   reasons: string[], // machine-readable reason codes for UI/tests
 * }
 */
export function evaluateScreening(state) {
  const urgent = isUrgent(state);
  const rightDecision = getEyeDecision(state?.right);
  const leftDecision = getEyeDecision(state?.left);
  const reasons = [];

  if (urgent) {
    URGENT_FLAG_KEYS.forEach((key) => {
      if (state?.urgentFlags?.[key]) reasons.push(`urgent:${key}`);
    });
    return {
      status: 'go_now',
      urgent: true,
      refer: true,
      canShowResult: true,
      rightDecision,
      leftDecision,
      reasons,
    };
  }

  const complete = areBothEyesComplete(state);
  if (!complete) {
    return {
      status: 'incomplete',
      urgent: false,
      refer: false,
      canShowResult: false,
      rightDecision,
      leftDecision,
      reasons: ['incomplete'],
    };
  }

  if (state.right.photo.label === 'cataract') reasons.push('right:photo:cataract');
  if (state.right.photo.label === 'unsure') reasons.push('right:photo:unsure_twice');
  if (state.right.vision === 'refer') reasons.push('right:vision:refer');

  if (state.left.photo.label === 'cataract') reasons.push('left:photo:cataract');
  if (state.left.photo.label === 'unsure') reasons.push('left:photo:unsure_twice');
  if (state.left.vision === 'refer') reasons.push('left:vision:refer');

  const refer = rightDecision === 'refer' || leftDecision === 'refer';

  return {
    status: refer ? 'refer' : 'no_refer',
    urgent: false,
    refer,
    canShowResult: true,
    rightDecision,
    leftDecision,
    reasons,
  };
}

/**
 * Convenience boolean wrapper returning the agreed `refer` value.
 */
export function computeRefer(state) {
  return evaluateScreening(state).refer;
}

/**
 * `isFake` is false ONLY when every value in the screening is real.
 * - If `useMockData` is true -> true (mock mode active)
 * - For urgent screenings: false only if mock mode is off
 * - For normal screenings: false only if BOTH eyes' photos and visions came from real sources
 */
export function computeIsFake(state) {
  if (state?.useMockData) return true;
  if (isUrgent(state)) return false;

  const rightPhotoFake = state?.right?.photoSource !== 'real';
  const leftPhotoFake = state?.left?.photoSource !== 'real';
  const rightVisionFake = state?.right?.visionSource !== 'real';
  const leftVisionFake = state?.left?.visionSource !== 'real';

  return Boolean(
    rightPhotoFake || leftPhotoFake || rightVisionFake || leftVisionFake
  );
}
