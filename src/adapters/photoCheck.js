/**
 * Adapter for Aryan's `src/camera/eye-model.js` and `src/camera/camera.js`.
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

import { loadFinder } from '../camera/camera.js';
import { loadModel, scorePhoto } from '../camera/eye-model.js';

const MOCK_PRESETS = {
  clear: { label: 'clear', score: 0.12 },
  cataract: { label: 'cataract', score: 0.87 },
  unsure: { label: 'unsure', score: 0.51 },
};

/**
 * Safe preload hook called when the app opens (non-blocking).
 * Returns { status: 'ready' | 'error', error?: string }.
 */
export async function preloadEyeModel({ useMockData = true } = {}) {
  if (useMockData) {
    return { status: 'ready' };
  }

  // The camera needs the face finder, which also takes a few seconds. Not awaited,
  // because the camera loads it again if this fails and shows its own message.
  loadFinder().catch(console.error);

  try {
    await loadModel();
    return { status: 'ready' };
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

  // The model keeps the phone busy, so let the waiting screen show first.
  await new Promise((resolve) => setTimeout(resolve, 50));
  const photo = await scorePhoto(canvasOrImage);
  return { photo, source: 'real' };
}
