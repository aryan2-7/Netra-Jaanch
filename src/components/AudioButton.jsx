import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playAudio } from '../adapters/audio.js';
import { t } from '../i18n.js';

export function AudioButton({ audioKey, lang }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'placeholder'

  async function handlePlay() {
    setStatus('playing');
    const result = await playAudio(audioKey, lang);
    setStatus(result.ok ? 'idle' : 'placeholder');
    if (!result.ok) {
      setTimeout(() => setStatus('idle'), 3000);
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handlePlay}
        className="w-full min-h-12 px-4 py-2.5 rounded-xl border-2 border-brand/30 bg-brand-light text-brand-dark font-semibold text-sm flex items-center justify-center gap-2 active:bg-teal-100"
      >
        <Volume2 className="w-5 h-5 shrink-0" />
        <span>
          {status === 'playing' ? t(lang, 'audioPlaying') : t(lang, 'listenAudio')}
        </span>
      </button>
      {status === 'placeholder' && (
        <p className="mt-1.5 text-center text-xs text-slate-600">
          {t(lang, 'audioMissing')}
        </p>
      )}
    </div>
  );
}
