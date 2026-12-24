/**
 * Adapter hook for Aashish's pre-recorded Nepali audio prompts.
 *
 * Drop files into /public/audio/<key>.mp3 (or .ogg). Workbox caches them for offline flight mode.
 * Returns { ok: boolean, message: string } so UI buttons can show gentle inline feedback.
 */

let activeAudio = null;

export function stopAudio() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

export async function playAudio(key, lang = 'ne') {
  stopAudio();

  const src = lang === 'ne' ? `/audio/${key}.mp3` : `/audio/${key}_en.mp3`;

  try {
    const audio = new Audio(src);
    activeAudio = audio;
    await audio.play();
    return { ok: true, key, src };
  } catch {
    // Graceful placeholder until recorded MP3 clips are added to /public/audio/.
    console.info(`[Netra Jaanch audio placeholder] Would play "${src}"`);
    return {
      ok: false,
      key,
      src,
      placeholder: true,
    };
  }
}
