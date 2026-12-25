/**
 * Adapter hook for Aashish's pre-recorded Nepali audio prompts.
 *
 * Blueprint rule: If no sound file exists yet for a screen, hide the सुन्नुहोस्
 * button instead of showing a missing-file message.
 */

const availabilityCache = new Map();
let activeAudio = null;

function getAudioSrc(key, lang = 'ne') {
  return lang === 'ne' ? `/audio/${key}.mp3` : `/audio/${key}_en.mp3`;
}

export async function checkAudioAvailable(key, lang = 'ne') {
  const src = getAudioSrc(key, lang);
  if (availabilityCache.has(src)) {
    return availabilityCache.get(src);
  }

  try {
    const res = await fetch(src, { method: 'HEAD' });
    const contentType = res.headers.get('content-type') || '';
    // Avoid treating Vite's SPA fallback index.html as an audio clip.
    const available = res.ok && contentType.startsWith('audio/');
    availabilityCache.set(src, available);
    return available;
  } catch {
    availabilityCache.set(src, false);
    return false;
  }
}

export function stopAudio() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

export async function playAudio(key, lang = 'ne') {
  stopAudio();
  const src = getAudioSrc(key, lang);

  try {
    const audio = new Audio(src);
    activeAudio = audio;
    await audio.play();
    return { ok: true, key, src };
  } catch {
    return { ok: false, key, src };
  }
}
