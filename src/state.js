/**
 * Netra Jaanch — Single Screening State Machine
 *
 * Step flow:
 *   start -> photo -> test -> result -> slip
 *   (go_now -> slip remains available if urgent flags are ever set)
 *
 * IMPORTANT:
 *   - All referral rules live ONLY in `src/result.js`.
 *   - `right` and `left` mean the PERSON's right and left eyes (not the screen's).
 *   - Aryan's camera page captures the RIGHT eye first, then the LEFT eye.
 *   - `null` means not tested yet. Do NOT show a result until both eyes are complete (unless urgent).
 */
import {
  URGENT_FLAG_KEYS,
  isUrgent,
  computeRefer,
  computeIsFake,
  shouldShowResult,
} from './result.js';

export { URGENT_FLAG_KEYS, isUrgent, computeRefer, computeIsFake, shouldShowResult };

export const STEPS = /** @type {const} */ ([
  'start',
  'photo',
  'test',
  'result',
  'slip',
]);

// Matches Aryan's camera flow: person's RIGHT eye first, then LEFT eye.
export const EYE_ORDER = /** @type {const} */ (['right', 'left']);

export const hasUrgentFlag = isUrgent;

function createEmptyEyeState() {
  return {
    photo: null,           // null | { label: 'clear' | 'cataract' | 'unsure', score: number }
    photoAttempts: 0,      // Tracks "unsure" retake count (1st unsure = retake, 2nd = refer)
    photoError: null,      // Non-null when scorePhoto() throws (photo stays null!)
    photoPreviewUrl: null, // Local blob preview only (never uploaded)
    photoSource: null,     // 'mock' | 'real' | null
    vision: null,          // null | 'pass' | 'refer'
    visionSource: null,    // 'mock' | 'real' | null
  };
}

/**
 * Creates a fresh `screeningState` object.
 * Preserves optional preferences (`lang`, `useMockData`) when resetting.
 */
export function createInitialState(overrides = {}) {
  const initial = {
    step: 'start',
    lang: overrides.lang ?? 'en',
    useMockData: overrides.useMockData ?? true,
    consentAccepted: false,

    // First-time model preload state (v2 model ~17.1 MB + ~15 MB ONNX WASM)
    modelStatus: overrides.modelStatus ?? 'idle', // 'idle' | 'loading' | 'ready' | 'error'
    modelError: null,

    // Agreed per-eye result format
    date: new Date().toISOString(),
    urgentFlags: {
      pain: false,
      redness: false,
      injury: false,
      suddenVisionLoss: false,
    },
    right: createEmptyEyeState(),
    left: createEmptyEyeState(),
    refer: false,
    isFake: true,
  };

  return {
    ...initial,
    refer: computeRefer(initial),
    isFake: computeIsFake(initial),
  };
}

/**
 * Extracts the clean team-convention result object (without UI-only fields).
 */
export function getResultPayload(state) {
  return {
    date: state.date,
    urgentFlags: { ...state.urgentFlags },
    urgent: isUrgent(state),
    right: {
      photo: state.right.photo ? { ...state.right.photo } : null,
      vision: state.right.vision,
    },
    left: {
      photo: state.left.photo ? { ...state.left.photo } : null,
      vision: state.left.vision,
    },
    refer: computeRefer(state),
    isFake: computeIsFake(state),
  };
}

/**
 * Pure step transition helper so Back rules live in one place.
 */
export function getPreviousStep(state) {
  switch (state.step) {
    case 'go_now':
      return 'start';
    case 'photo':
      return 'start';
    case 'test':
      return 'photo';
    case 'result':
      return 'test';
    case 'slip':
      return isUrgent(state) ? 'go_now' : 'result';
    case 'start':
    default:
      return null;
  }
}

/**
 * Returns 1-based step index (1..6) for the top progress bar.
 */
export function getStepProgress(step) {
  if (step === 'go_now') return { current: 2, total: STEPS.length, isUrgent: true };
  const idx = STEPS.indexOf(step);
  return { current: idx >= 0 ? idx + 1 : 1, total: STEPS.length, isUrgent: false };
}

function finalizeDerived(nextState) {
  return {
    ...nextState,
    refer: computeRefer(nextState),
    isFake: computeIsFake(nextState),
  };
}

/**
 * Single reducer governing all `screeningState` updates.
 */
export function screeningReducer(state, action) {
  switch (action.type) {
    case 'SET_STEP': {
      // Guard: do not show final result screen unless urgent or both eyes are complete.
      if (action.step === 'result' && !shouldShowResult(state)) {
        return state;
      }
      return { ...state, step: action.step };
    }

    case 'GO_BACK': {
      const prev = getPreviousStep(state);
      return prev ? { ...state, step: prev } : state;
    }

    case 'TOGGLE_LANG': {
      return { ...state, lang: state.lang === 'en' ? 'ne' : 'en' };
    }

    case 'TOGGLE_MOCK_DATA': {
      return finalizeDerived({ ...state, useMockData: !state.useMockData });
    }

    case 'SET_MODEL_STATUS': {
      return {
        ...state,
        modelStatus: action.status,
        modelError: action.error ?? null,
      };
    }

    case 'START_SCREENING': {
      return finalizeDerived({
        ...state,
        date: new Date().toISOString(),
        consentAccepted: true,
        step: 'photo',
      });
    }

    case 'SET_URGENT_FLAG': {
      const urgentFlags = {
        ...state.urgentFlags,
        [action.key]: Boolean(action.value),
      };
      return finalizeDerived({ ...state, urgentFlags });
    }

    case 'SUBMIT_QUESTIONS': {
      const urgent = isUrgent(state);
      return finalizeDerived({
        ...state,
        step: urgent ? 'go_now' : 'photo',
      });
    }

    case 'SET_EYE_PHOTO_RESULT': {
      const eye = action.eye; // 'right' | 'left'
      const prevEye = state[eye];
      const isRetakingUnsure =
        prevEye.photo?.label === 'unsure' ||
        (prevEye.photo === null && prevEye.photoAttempts > 0);
      const nextAttempts = isRetakingUnsure ? prevEye.photoAttempts + 1 : 1;

      // Expect `action.photo` to be `{ label: 'clear' | 'cataract' | 'unsure', score: number }`.
      const nextEye = {
        ...prevEye,
        photo: {
          label: action.photo.label,
          score: action.photo.score,
        },
        photoAttempts: nextAttempts,
        photoError: null,
        photoPreviewUrl: action.previewUrl ?? prevEye.photoPreviewUrl,
        photoSource: action.source === 'real' ? 'real' : 'mock',
      };

      return finalizeDerived({ ...state, [eye]: nextEye });
    }

    case 'SET_EYE_PHOTO_ERROR': {
      const eye = action.eye;
      const prevEye = state[eye];
      // Rule: if scorePhoto throws, leave `photo` as `null`. Never default to 'clear'.
      const nextEye = {
        ...prevEye,
        photo: null,
        photoError: action.error || 'Model could not check this photo. Please try again.',
        photoPreviewUrl: action.previewUrl ?? prevEye.photoPreviewUrl,
        photoSource: null,
      };
      return finalizeDerived({ ...state, [eye]: nextEye });
    }

    case 'CLEAR_EYE_PHOTO': {
      const eye = action.eye;
      const prevEye = state[eye];
      // Preserve `photoAttempts` if clearing specifically for an "unsure" retake.
      const keepAttempts = action.keepAttempts ? prevEye.photoAttempts : 0;
      return finalizeDerived({
        ...state,
        [eye]: {
          ...prevEye,
          photo: null,
          photoAttempts: keepAttempts,
          photoError: null,
          photoPreviewUrl: null,
          photoSource: null,
        },
      });
    }

    case 'SET_EYE_VISION_RESULT': {
      const eye = action.eye; // 'right' | 'left'
      const prevEye = state[eye];
      const nextEye = {
        ...prevEye,
        vision: action.result, // 'pass' | 'refer'
        visionSource: action.source === 'real' ? 'real' : 'mock',
      };
      return finalizeDerived({ ...state, [eye]: nextEye });
    }

    case 'RESET': {
      // Preserve language, mock mode, and already-loaded model status across repeat screenings.
      return createInitialState({
        lang: state.lang,
        useMockData: state.useMockData,
        modelStatus: state.modelStatus,
      });
    }

    default:
      return state;
  }
}
