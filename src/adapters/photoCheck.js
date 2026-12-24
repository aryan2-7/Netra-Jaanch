/**
 * Adapter for Aryan's `src/camera/eye-model.js` and `src/camera/camera.js`.
 *
 * When merging `aryan/camera-model` + `aashish/train-model` (v2):
 *   1. Copy BOTH `model.onnx` (17.1 MB) and `model.json` together into `public/model/`.
 *   2. Verify `src/camera/eye-model.js` loads from `/model/` (NOT `../../public/model/`),
 *      because Vite serves `public/` at `/` after build & deploy.
 *   3. Uncomment the two imports below and connect `loadModel()` / `scorePhoto(canvas)`.
 *
 * Contract from Aryan's module:
 *   loadModel()          -> Promise<void> (takes a few seconds; ~32 MB first time)
 *   scorePhoto(canvas)   -> Promise<{ label: 'clear' | 'cataract' | 'unsure', score: number }>
 *   forModel()           -> 224x224 HTMLCanvasElement from `src/camera/camera.js`
 *
 * Safety rule:
 *   If `scorePhoto()` throws, DO NOT catch and return 'clear'. Let the caller leave
 *   `photo` as `null` and ask the person to try again.
 */

// TODO (when merging aryan/camera-model):
// import { loadModel, scorePhoto } from '../camera/eye-model.js';

export const MODEL_BASE_URL = '/model/';

const MOCK_PRESETS = {
  clear: { label: 'clear', score: 0.12 },
  cataract: { label: 'cataract', score: 0.87 },
  unsure: { label: 'unsure', score: 0.51 },
};

/**
 * Safe preload hook called when the app opens (non-blocking).
 * Returns { status: 'ready' | 'missing' | 'error', error?: string }.
 */
export async function preloadEyeModel({ useMockData = true } = {}) {
  if (useMockData) {
    return { status: 'ready' };
  }

  try {
    // Check that model.json & model.onnx are placed in public/model/
    const res = await fetch(`${MODEL_BASE_URL}model.json`, { method: 'HEAD' });
    if (!res.ok) {
      return {
        status: 'error',
        error: 'Model files missing in public/model/ (model.onnx + model.json).',
      };
    }

    // TODO (when merging aryan/camera-model):
    // await loadModel();
    // return { status: 'ready' };

    return {
      status: 'error',
      error: 'Aryan’s src/camera/eye-model.js is not wired in yet.',
    };
  } catch (err) {
    return {
      status: 'error',
      error: err?.message || 'Could not load eye model.',
    };
  }
}

/**
 * Scores a single eye's 224x224 canvas crop.
 * Returns `{ photo: { label, score }, source: 'mock' | 'real' }`.
 * THROWS on model failure — caller MUST leave `photo: null` and ask to try again.
 */
export async function runPhotoCheck(
  canvasOrImage,
  { useMockData = true, mockLabel = 'clear', mockError = false } = {}
) {
  if (useMockData) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (mockError) {
      throw new Error('Simulated model failure — please retake the photo.');
    }
    const preset = MOCK_PRESETS[mockLabel] ?? MOCK_PRESETS.unsure;
    return {
      photo: { label: preset.label, score: preset.score },
      source: 'mock',
    };
  }

  // TODO (when merging aryan/camera-model):
  // const photo = await scorePhoto(canvasOrImage); // { label, score }
  // return { photo, source: 'real' };

  throw new Error(
    'Live eye model is not connected yet. Merge src/camera/eye-model.js and copy v2 model files to public/model/.'
  );
}
