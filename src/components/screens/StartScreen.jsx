import { Clock } from 'lucide-react';
import { TopBar } from '../TopBar.jsx';
import { AudioButton } from '../AudioButton.jsx';
import { StartPath } from '../StartPath.jsx';
import { t } from '../../i18n.js';

/**
 * Screen 1 — Start. One page without a picture box: the 3D vessel path is the layout.
 * Everything fits the screen, so the start button is always visible.
 */
export function StartScreen({ state, onStart, onToggleLang, onToggleMock }) {
  const { lang, useMockData } = state;

  return (
    <section className="flex flex-col h-dvh min-h-[600px] bg-paper overflow-hidden">
      <TopBar lang={lang} isStart onToggleLang={onToggleLang} />

      <div className="flex-none my-auto">
      <div className="px-5 pt-1 flex items-start justify-between gap-3">
        <h1 className="text-[clamp(28px,min(9.6vw,4.7vh),40px)] leading-[1.18] font-bold text-ink text-balance">
          {t(lang, 'startTitle')}
        </h1>
        <AudioButton audioKey="start_intro" lang={lang} round className="mt-1" />
      </div>
      <div className="px-5 pt-1 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[17px] font-semibold text-ink-soft">
          <Clock className="w-5 h-5" strokeWidth={2.3} />
          {t(lang, 'startTime')}
        </p>
        {/* Mode switch for development / demo testing */}
        <button
          type="button"
          onClick={onToggleMock}
          className="min-h-8 px-2.5 rounded-full border border-ink/20 text-[14px] font-semibold text-ink-soft"
          aria-pressed={useMockData}
        >
          {t(lang, useMockData ? 'mockOn' : 'mockOff')}
        </button>
      </div>
      </div>

      <div className="st-room flex justify-center items-end">
        <StartPath lang={lang} />
      </div>

      <div className="relative z-10 flex-none px-5 pb-5">
        <button
          type="button"
          onClick={onStart}
          className="st-go w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'startButton')}
        </button>
      </div>
    </section>
  );
}
