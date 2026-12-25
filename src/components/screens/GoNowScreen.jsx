import { OctagonAlert } from 'lucide-react';
import { TopBar } from '../TopBar.jsx';
import { URGENT_FLAG_KEYS } from '../../result.js';
import { t } from '../../i18n.js';

/**
 * Screen 3 — Go to hospital today.
 * Whole screen is urgent red (#B3161B). NO picture, NO slide, NO blinking.
 */
export function GoNowScreen({ state, onBack, onCreateSlip }) {
  const { lang, urgentFlags } = state;
  const activeFlags = URGENT_FLAG_KEYS.filter((key) => urgentFlags[key]);

  return (
    <section className="nj-red flex flex-col flex-1 min-h-dvh bg-urgent text-white">
      <TopBar
        lang={lang}
        audioKey="go_now_urgent"
        showBack
        onBack={onBack}
        inverted
      />

      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col items-center justify-center text-center gap-4">
        <OctagonAlert className="w-[92px] h-[92px] text-white" strokeWidth={2} aria-hidden="true" />

        <h1 className="text-[40px] leading-[1.18] font-bold text-white text-balance">
          {t(lang, 'goNowTitle')}
        </h1>

        <p className="text-[20px] leading-[1.45] text-white max-w-[30ch]">
          {t(lang, 'goNowBody')}
        </p>

        {activeFlags.length > 0 && (
          <div className="w-full max-w-xs border-y-2 border-white/60 py-2.5 px-2 text-[21px] font-bold text-white space-y-1">
            {activeFlags.map((key) => (
              <p key={key}>{t(lang, `urgentFlags.${key}.label`)}</p>
            ))}
          </div>
        )}

        <p className="text-[20px] font-bold text-white pt-1">
          {t(lang, 'disclaimer')}
        </p>
      </div>

      <div className="px-5 pt-2 pb-5 flex-none">
        <button
          type="button"
          onClick={onCreateSlip}
          className="w-full min-h-[64px] px-4 rounded-[20px] bg-white text-urgent text-[22px] font-bold active:bg-slate-100"
        >
          {t(lang, 'goNowAction')}
        </button>
      </div>
    </section>
  );
}
