import { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { AudioButton } from '../AudioButton.jsx';
import { runVisionTest } from '../../adapters/visionTest.js';
import { EYE_ORDER } from '../../state.js';
import { areBothVisionsComplete } from '../../result.js';
import { t } from '../../i18n.js';
import { TurningE } from '../../vision/turning-e.jsx';
import { TEXT } from '../../vision/text.js';

export function TestScreen({ state, onVisionResult, onContinue }) {
  const { lang, useMockData } = state;
  const bothDone = areBothVisionsComplete(state);
  const [testing, setTesting] = useState(null); // null, 'right' or 'left'

  async function handleSelect(eye, mockResult) {
    const response = await runVisionTest(eye, {
      useMockData,
      mockResult,
    });
    if (response.result === 'pass' || response.result === 'refer') {
      onVisionResult(eye, response.result, response.source);
    }
  }

  if (!useMockData && testing) {
    return (
      <TurningE
        key={testing}
        eye={testing}
        lang={lang}
        onDone={(result) => {
          // A stopped test gives null. Saving nothing keeps the eye "Not tested".
          if (result) onVisionResult(testing, result.pass ? 'pass' : 'refer', 'real');
          setTesting(null);
        }}
      />
    );
  }

  return (
    <section className="flex flex-col flex-1 justify-between gap-5 p-5">
      <div className="flex flex-col gap-3.5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">
            {t(lang, 'testTitle')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t(lang, 'testBody')}</p>
        </div>

        {/* Person's right/left reminder */}
        <p className="text-xs font-semibold text-brand-dark bg-brand-light border border-brand/25 rounded-xl px-3 py-2">
          {t(lang, 'eyeSideReminder')}
        </p>

        <AudioButton audioKey="vision_test_intro" lang={lang} />

        {/* Static visual placeholder for the calibrated Turning-E optotype */}
        {useMockData && (
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col items-center gap-2 text-center">
            <div
              className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center select-none"
              aria-hidden="true"
            >
              <span className="text-5xl font-black text-slate-900 leading-none">E</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t(lang, 'testPlaceholderNote')}
            </p>
          </div>
        )}

        {useMockData && (
          <p className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-center">
            {t(lang, 'testRunMockHint')}
          </p>
        )}

        {/* Per-eye controls: RIGHT eye first, then LEFT eye */}
        {EYE_ORDER.map((eye, idx) => {
          const status = state[eye].vision; // null | 'pass' | 'refer'
          return (
            <div
              key={eye}
              className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-brand shrink-0" />
                  <span className="text-base font-bold text-slate-900">
                    {idx + 1}. {t(lang, eye === 'right' ? 'personRightEye' : 'personLeftEye')}
                  </span>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    status === 'pass'
                      ? 'bg-emerald-100 text-emerald-900'
                      : status === 'refer'
                        ? 'bg-red-100 text-red-900'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t(lang, status ?? 'pending')}
                </span>
              </div>

              {useMockData ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelect(eye, 'pass')}
                    aria-pressed={status === 'pass'}
                    className={`min-h-14 rounded-xl border-2 text-base font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      status === 'pass'
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-emerald-600 bg-white text-emerald-900 active:bg-emerald-50'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{t(lang, 'pass')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelect(eye, 'refer')}
                    aria-pressed={status === 'refer'}
                    className={`min-h-14 rounded-xl border-2 text-base font-bold flex items-center justify-center gap-1.5 transition-colors ${
                      status === 'refer'
                        ? 'border-red-700 bg-red-700 text-white'
                        : 'border-red-600 bg-white text-red-900 active:bg-red-50'
                    }`}
                  >
                    <AlertTriangle className="w-5 h-5" />
                    <span>{t(lang, 'refer')}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setTesting(eye)}
                  className="min-h-14 rounded-xl bg-brand text-white text-base font-bold active:bg-brand-dark"
                >
                  {TEXT[lang].start}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* 1 Primary Action */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={onContinue}
          disabled={!bothDone}
          className="w-full min-h-16 px-6 rounded-2xl bg-brand text-white text-lg font-bold shadow-sm flex items-center justify-center gap-2.5 active:bg-brand-dark disabled:bg-slate-300 disabled:text-slate-600"
        >
          <span>{t(lang, 'testContinue')}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        {!bothDone && (
          <p className="text-center text-xs text-slate-600 mt-1.5">
            {t(lang, 'testNeedBoth')}
          </p>
        )}
      </div>
    </section>
  );
}
