import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { checkAudioAvailable, playAudio, stopAudio } from '../adapters/audio.js';
import { t } from '../i18n.js';

/**
 * Blueprint सुन्नुहोस् pill button.
 * Hides itself cleanly when no recorded audio file exists for the current screen.
 */
export function AudioButton({ audioKey, lang, inverted = false, round = false, className = '' }) {
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    checkAudioAvailable(audioKey, lang).then((ok) => {
      if (!cancelled) setAvailable(ok);
    });
    return () => {
      cancelled = true;
      // Otherwise the old page keeps talking over the next one, or in the other language.
      stopAudio();
    };
  }, [audioKey, lang]);

  if (!available) return null;

  async function handlePlay() {
    setPlaying(true);
    await playAudio(audioKey, lang);
    setPlaying(false);
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={`inline-flex items-center justify-center gap-2 ${round ? 'w-13 h-13' : 'min-h-12 px-3.5'} rounded-full font-bold text-[18px] leading-none shrink-0 transition-colors ${
        inverted
          ? 'bg-white text-ink active:bg-slate-100'
          : 'bg-brand-light text-brand active:bg-brand active:text-white'
      } ${className}`}
    >
      <Volume2 className="w-6 h-6 shrink-0" strokeWidth={2.2} />
      <span className={round ? 'sr-only' : ''}>{playing ? t(lang, 'audioPlaying') : t(lang, 'listenAudio')}</span>
    </button>
  );
}
