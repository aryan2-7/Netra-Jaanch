import { Eye, ShieldCheck, ArrowRight, WifiOff, Loader2 } from 'lucide-react';
import { AudioButton } from '../AudioButton.jsx';
import { t } from '../../i18n.js';

export function StartScreen({ state, onStart }) {
  const { lang, useMockData, modelStatus, modelError } = state;

  return (
    <section className="flex flex-col flex-1 justify-between gap-6 p-5">
      <div className="flex flex-col items-center text-center gap-4 pt-3">
        <div className="w-20 h-20 rounded-3xl bg-brand text-white flex items-center justify-center shadow-sm">
          <Eye className="w-11 h-11" strokeWidth={2} />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-semibold">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t(lang, 'offlineReady')}</span>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {t(lang, 'appName')}
          </h1>
          <p className="text-sm font-semibold text-brand mt-0.5">
            {t(lang, 'appSubtitle')}
          </p>
        </div>

        <p className="text-lg font-medium text-slate-800 leading-snug max-w-xs">
          {t(lang, 'startTitle')}
        </p>
        <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
          {t(lang, 'startBody')}
        </p>

        <AudioButton audioKey="start_intro" lang={lang} />

        {/* First-time ~32 MB v2 model loading status when Live Mode is active */}
        {!useMockData && modelStatus === 'loading' && (
          <div className="w-full rounded-xl border border-blue-300 bg-blue-50 px-3 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-blue-900">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{t(lang, 'modelLoading')}</span>
          </div>
        )}
        {!useMockData && modelStatus === 'error' && (
          <div className="w-full rounded-xl border border-red-300 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900">
            {t(lang, 'modelErrorPrefix')}: {modelError}
          </div>
        )}

        {/* Consent & Privacy Box */}
        <div className="w-full rounded-2xl border-2 border-slate-200 bg-white p-4 text-left flex gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700 leading-snug">
            <p>{t(lang, 'consentNote')}</p>
            <p className="mt-1.5 font-bold text-slate-900">{t(lang, 'disclaimer')}</p>
          </div>
        </div>
      </div>

      {/* 1 Primary Action */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={onStart}
          className="w-full min-h-16 px-6 rounded-2xl bg-brand text-white text-lg font-bold shadow-sm flex items-center justify-center gap-2.5 active:bg-brand-dark"
        >
          <span>{t(lang, 'startButton')}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
