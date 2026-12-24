import { AlertOctagon, FileText } from 'lucide-react';
import { AudioButton } from '../AudioButton.jsx';
import { URGENT_FLAG_KEYS } from '../../state.js';
import { t } from '../../i18n.js';

export function GoNowScreen({ state, onCreateSlip }) {
  const { lang, urgentFlags } = state;
  const activeFlags = URGENT_FLAG_KEYS.filter((key) => urgentFlags[key]);

  return (
    <section className="flex flex-col flex-1 justify-between gap-5 p-5 bg-red-50">
      <div className="flex flex-col items-center text-center gap-4 pt-3">
        <div className="w-20 h-20 rounded-full bg-red-700 text-white flex items-center justify-center shadow-sm">
          <AlertOctagon className="w-11 h-11" />
        </div>

        <span className="px-3.5 py-1 rounded-full bg-red-700 text-white text-xs font-extrabold uppercase tracking-wider">
          {t(lang, 'goNowBadge')}
        </span>

        <h1 className="text-3xl font-extrabold text-red-950 leading-tight">
          {t(lang, 'goNowTitle')}
        </h1>

        <p className="text-base font-medium text-red-900 leading-relaxed max-w-sm">
          {t(lang, 'goNowBody')}
        </p>

        <AudioButton audioKey="go_now_urgent" lang={lang} />

        <div className="w-full rounded-2xl border-2 border-red-300 bg-white p-4 text-left">
          <p className="text-xs font-bold uppercase tracking-wide text-red-800 mb-2">
            {t(lang, 'goNowReported')}
          </p>
          <ul className="space-y-1.5">
            {activeFlags.map((key) => (
              <li
                key={key}
                className="text-base font-bold text-slate-900 flex items-center gap-2"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0" />
                <span>{t(lang, `urgentFlags.${key}.label`)}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs font-semibold text-red-900/80">
          {t(lang, 'disclaimer')}
        </p>
      </div>

      <div className="pt-2 pb-2 flex flex-col gap-2">
        <button
          type="button"
          onClick={onCreateSlip}
          className="w-full min-h-16 px-6 rounded-2xl bg-red-700 text-white text-lg font-bold shadow-sm flex items-center justify-center gap-2.5 active:bg-red-800"
        >
          <FileText className="w-5 h-5" />
          <span>{t(lang, 'goNowAction')}</span>
        </button>
        <p className="text-center text-xs text-slate-700">{t(lang, 'goNowBackNote')}</p>
      </div>
    </section>
  );
}
