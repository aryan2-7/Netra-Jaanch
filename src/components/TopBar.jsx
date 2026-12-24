import { ArrowLeft, RotateCcw, Globe, FlaskConical } from 'lucide-react';
import { getStepProgress } from '../state.js';
import { t } from '../i18n.js';

export function TopBar({ state, onBack, onReset, onToggleLang, onToggleMock }) {
  const { current, total, isUrgent } = getStepProgress(state.step);
  const canGoBack = state.step !== 'start';
  const progressPct = Math.round((current / total) * 100);

  return (
    <header className="no-print sticky top-0 z-20 bg-white border-b border-slate-200 px-4 pt-3 pb-2.5">
      <div className="flex items-center justify-between gap-2">
        {/* Left: Back button or app emblem */}
        <div className="flex items-center gap-2 min-w-0">
          {canGoBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold active:bg-slate-100"
              aria-label={t(state.lang, 'back')}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t(state.lang, 'back')}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 font-bold text-brand text-base">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand text-white text-sm font-extrabold">
                NJ
              </span>
              <span className="truncate">{t(state.lang, 'appName')}</span>
            </span>
          )}
        </div>

        {/* Right: Quick toggles & Reset */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMock}
            className={`inline-flex items-center gap-1 min-h-11 px-2.5 rounded-xl border text-xs font-bold transition-colors ${
              state.useMockData
                ? 'bg-amber-50 border-amber-400 text-amber-900'
                : 'bg-emerald-50 border-emerald-400 text-emerald-900'
            }`}
            title="Toggle mock data vs live teammate modules"
            aria-pressed={state.useMockData}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{t(state.lang, state.useMockData ? 'mockOn' : 'mockOff')}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 min-h-11 px-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs font-bold active:bg-slate-100"
            aria-label="Switch language"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t(state.lang, 'langSwitch')}</span>
          </button>

          {state.step !== 'start' && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-xl border border-slate-300 bg-white text-slate-700 active:bg-slate-100"
              aria-label={t(state.lang, 'reset')}
              title={t(state.lang, 'reset')}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mt-2.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
          <span>
            {t(state.lang, 'stepLabel')} {current} / {total}
          </span>
          {isUrgent && (
            <span className="text-red-700 font-bold uppercase tracking-wide">
              {t(state.lang, 'goNowBadge')}
            </span>
          )}
        </div>
        <div
          className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
          role="progressbar"
          aria-valuenow={current}
          aria-valuemin={1}
          aria-valuemax={total}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isUrgent ? 'bg-red-600' : 'bg-brand'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </header>
  );
}
