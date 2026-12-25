/**
 * Adapter hook for Aashish's pre-recorded Nepali audio prompts.
 *
 * Blueprint rule: If no sound file exists yet for a screen, hide the सुन्नुहोस्
 * button instead of showing a missing-file message.
 */

const clips = new Map(); // file name -> the clip in memory, or null if there is no such clip
let activeAudio = null;

function getAudioSrc(key, lang = 'ne') {
  return lang === 'ne' ? `/audio/${key}.mp3` : `/audio/${key}_en.mp3`;
}

export async function checkAudioAvailable(key, lang = 'ne') {
  const src = getAudioSrc(key, lang);
  if (!clips.has(src)) {
    try {
      // The whole clip, not only HEAD: without internet the saved app can only answer full requests.
      const res = await fetch(src);
      // Avoid treating a fallback index.html as an audio clip.
      const isClip = res.ok && (res.headers.get('content-type') || '').startsWith('audio/');
      clips.set(src, isClip ? URL.createObjectURL(await res.blob()) : null);
    } catch {
      return false; // no internet and not saved yet, so look again next time
    }
  }
  return clips.get(src) !== null;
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
    const audio = new Audio(clips.get(src) ?? src);
    activeAudio = audio;
    await audio.play();
    return { ok: true, key, src };
  } catch {
    return { ok: false, key, src };
  }
}
