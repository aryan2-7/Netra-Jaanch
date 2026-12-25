import { AudioButton } from '../AudioButton.jsx';
import { StartPath } from '../StartPath.jsx';
import { t } from '../../i18n.js';
import { useOfflineCopy } from '../../utils/offlineCopy.js';

const OFFLINE_DOT = { saving: 'bg-gold animate-pulse', ready: 'bg-brand', failed: 'bg-crimson' };

/**
 * Screen 1 — Start. One page without a picture box: the 3D trail is the layout.
 * Everything fits the screen, so the start button is always visible.
 */
export function StartScreen({ state, onStart, onToggleLang, onToggleMock }) {
  const { lang, useMockData } = state;
  const offline = useOfflineCopy();

  return (
    <section className="relative flex flex-col h-dvh min-h-[600px] bg-paper overflow-hidden">
      <header className="flex-none flex items-center gap-1 px-5 pt-3">
        <img src="/full-name.svg" alt={t(lang, 'appName')} className="h-[46px] w-auto mr-auto select-none" />
        <button type="button" onClick={onToggleLang} className="min-h-12 px-3 last:-mr-3 rounded-full text-brand font-semibold text-[17px] active:bg-brand-light">
          {t(lang, 'langSwitch')}
        </button>
        <AudioButton audioKey="start_intro" lang={lang} round />
      </header>
      {offline && (
        <p role="status" className="absolute z-10 left-5 top-[64px] min-h-9 flex items-center gap-2 text-[14px] font-medium text-ink-soft">
          <i className={`w-2.5 h-2.5 rounded-full shrink-0 ${OFFLINE_DOT[offline]}`} />
          {t(lang, `offline_${offline}`)}
        </p>
      )}
      {/* Mode switch for development / demo testing */}
      <button
        type="button"
        onClick={onToggleMock}
        className="absolute z-10 right-5 top-[64px] min-h-9 pl-3 text-[14px] font-medium text-ink-soft"
        aria-pressed={useMockData}
      >
        {t(lang, useMockData ? 'mockOn' : 'mockOff')}
      </button>

      <h1 className="flex-none my-auto pt-8 px-5 text-center text-[clamp(25px,7.4vw,31px)] leading-[1.25] font-bold text-crimson">
        {t(lang, 'startTitle')}
      </h1>

      <div className="st-room flex justify-center items-end">
        <StartPath lang={lang} />
      </div>

      <div className="relative z-10 flex-none px-5 pb-4">
        <button
          type="button"
          onClick={onStart}
          className="st-go w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'startButton')}
        </button>
        <p className="pt-3 text-center text-balance text-[14.5px] leading-[1.45] font-medium text-ink-soft">
          {t(lang, 'consentShort')}
          <br />
          <b className="font-bold text-ink">{t(lang, 'disclaimer')}</b>
        </p>
      </div>
    </section>
  );
}
