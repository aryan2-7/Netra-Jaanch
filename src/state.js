/**
 * Netra Jaanch — Single Screening State Machine (aligned with blueprint)
 *
 * Step flow:
 *   start -> questions (4 safety questions, 1 at a time) -> (go_now OR photo) -> test -> result -> slip
 *   go_now -> slip (skips photo & vision test for urgent same-day care)
 *
 * IMPORTANT:
 *   - All referral rules live ONLY in `src/result.js`.
 *   - Opens in Nepali (`lang: 'ne'`) by default.
 *   - `right` and `left` mean the PERSON's right and left eyes (not the screen's).
 *   - Right eye is checked FIRST, then Left eye.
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
  'questions',
  'photo',
  'test',
  'result',
  'slip',
]);

export const EYE_ORDER = /** @type {const} */ (['right', 'left']);

export const hasUrgentFlag = isUrgent;

function createEmptyEyeState() {
  return {
    photo: null,
    photoAttempts: 0,
    photoError: null,
    photoPreviewUrl: null,
    photoSource: null,
    vision: null,
    visionSource: null,
  };
}

export function createInitialState(overrides = {}) {
  const initial = {
    step: 'start',
    navDir: 'next', // 'next' | 'back' (used for nj-next / nj-back transitions)
    lang: overrides.lang ?? 'ne',
    useMockData: overrides.useMockData ?? true,
    consentAccepted: false,

    // First-time model preload state (v2 model ~17.1 MB + ~15 MB ONNX WASM)
    modelStatus: overrides.modelStatus ?? 'idle',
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

export function getPreviousStep(state) {
  switch (state.step) {
    case 'questions':
      return 'start';
    case 'go_now':
      return 'questions';
    case 'photo':
      return 'questions';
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
 * Returns 1..4 progress matching the blueprint's crimson vessel line:
 *   1 = safety questions, 2 = photo, 3 = vision test, 4 = result
 */
export function getStepProgress(step) {
  switch (step) {
    case 'questions':
      return { current: 1, total: 4, isUrgent: false };
    case 'photo':
      return { current: 2, total: 4, isUrgent: false };
    case 'test':
      return { current: 3, total: 4, isUrgent: false };
    case 'result':
      return { current: 4, total: 4, isUrgent: false };
    case 'go_now':
      return { current: 1, total: 4, isUrgent: true };
    default:
      return { current: 0, total: 4, isUrgent: false };
  }
}

function finalizeDerived(nextState) {
  return {
    ...nextState,
    refer: computeRefer(nextState),
    isFake: computeIsFake(nextState),
  };
}

export function screeningReducer(state, action) {
  switch (action.type) {
    case 'SET_STEP': {
      if (action.step === 'result' && !shouldShowResult(state)) {
        return state;
      }
      return { ...state, step: action.step, navDir: 'next' };
    }

    case 'GO_BACK': {
      const prev = getPreviousStep(state);
      return prev ? { ...state, step: prev, navDir: 'back' } : state;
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
        step: 'questions',
        navDir: 'next',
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
        navDir: 'next',
      });
    }

    case 'SET_EYE_PHOTO_RESULT': {
      const eye = action.eye;
      const prevEye = state[eye];
      const isRetakingUnsure =
        prevEye.photo?.label === 'unsure' ||
        (prevEye.photo === null && prevEye.photoAttempts > 0);
      const nextAttempts = isRetakingUnsure ? prevEye.photoAttempts + 1 : 1;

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
      const eye = action.eye;
      const prevEye = state[eye];
      const nextEye = {
        ...prevEye,
        vision: action.result,
        visionSource: action.source === 'real' ? 'real' : 'mock',
      };
      return finalizeDerived({ ...state, [eye]: nextEye });
    }

    case 'RESET': {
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
