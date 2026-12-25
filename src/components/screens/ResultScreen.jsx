import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  FileText,
  FlaskConical,
  ArrowLeft,
} from 'lucide-react';
import { AudioButton } from '../AudioButton.jsx';
import { EYE_ORDER } from '../../state.js';
import {
  URGENT_FLAG_KEYS,
  evaluateScreening,
  computeIsFake,
} from '../../result.js';
import { t } from '../../i18n.js';

export function ResultScreen({ state, onGenerateSlip, onBack }) {
  const { lang, urgentFlags } = state;
  const evaluation = evaluateScreening(state);
  const isFake = computeIsFake(state);
  const activeUrgent = URGENT_FLAG_KEYS.filter((k) => urgentFlags[k]);

  // Safety guard: do NOT show a result until both eyes are complete (unless urgent).
  if (!evaluation.canShowResult) {
    return (
      <section className="flex flex-col flex-1 justify-between gap-5 p-5">
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 text-amber-950 flex flex-col gap-2">
          <AlertTriangle className="w-8 h-8 text-amber-700" />
          <h1 className="text-xl font-extrabold">{t(lang, 'resultIncompleteTitle')}</h1>
          <p className="text-sm leading-relaxed">{t(lang, 'resultIncompleteBody')}</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="w-full min-h-14 rounded-2xl bg-brand text-white text-base font-bold flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t(lang, 'back')}</span>
        </button>
      </section>
    );
  }

  const bannerStyle = evaluation.urgent
    ? {
        bg: 'bg-red-700',
        title: t(lang, 'resultBannerUrgent'),
        guidance: t(lang, 'resultGuidanceUrgent'),
        icon: AlertOctagon,
      }
    : evaluation.refer
      ? {
          bg: 'bg-amber-600',
          title: t(lang, 'resultBannerRefer'),
          guidance: t(lang, 'resultGuidanceRefer'),
          icon: AlertTriangle,
        }
      : {
          bg: 'bg-emerald-700',
          title: t(lang, 'resultBannerNoRefer'),
          guidance: t(lang, 'resultGuidanceNoRefer'),
          icon: CheckCircle2,
        };

  const BannerIcon = bannerStyle.icon;

  function formatEyePhotoText(eye) {
    if (!eye.photo) return t(lang, 'photoNotTested');
    if (eye.photo.label === 'unsure' && eye.photoAttempts >= 2) {
      return t(lang, 'photoLabels.unsureFinal');
    }
    return t(lang, `photoLabels.${eye.photo.label}`);
  }

  return (
    <section className="flex flex-col flex-1 justify-between gap-5 p-5">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t(lang, 'resultTitle')}
          </h1>
          {isFake && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-400 text-amber-900 text-[10px] font-extrabold uppercase">
              <FlaskConical className="w-3 h-3" />
              <span>{t(lang, 'fakeDataBadge')}</span>
            </span>
          )}
        </div>

        {isFake && (
          <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2">
            {t(lang, 'fakeDataNote')}
          </p>
        )}

        {/* Overall Guidance Banner — NO score numbers shown to people */}
        <div className={`rounded-2xl ${bannerStyle.bg} text-white p-5 flex flex-col gap-2`}>
          <div className="flex items-center gap-2.5">
            <BannerIcon className="w-7 h-7 shrink-0" />
            <p className="text-xl font-extrabold leading-tight">{bannerStyle.title}</p>
          </div>
          <p className="text-sm text-white/95 leading-relaxed">{bannerStyle.guidance}</p>
        </div>

        <AudioButton
          audioKey={evaluation.refer ? 'result_refer' : 'result_no_refer'}
          lang={lang}
        />

        {/* Urgent flags summary */}
        <div className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-3.5 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">
            {t(lang, 'resultUrgentRow')}
          </span>
          <span
            className={`text-sm font-bold text-right ${
              activeUrgent.length > 0 ? 'text-red-800' : 'text-emerald-800'
            }`}
          >
            {activeUrgent.length > 0
              ? activeUrgent.map((k) => t(lang, `urgentFlags.${k}.label`)).join(', ')
              : t(lang, 'resultNone')}
          </span>
        </div>

        {/* Per-eye breakdown: Person's RIGHT eye first, then LEFT eye */}
        <div className="flex flex-col gap-3">
          {EYE_ORDER.map((eye) => {
            const eyeData = state[eye];
            const eyeDecision =
              eye === 'right' ? evaluation.rightDecision : evaluation.leftDecision;
            const eyeRefer = eyeDecision === 'refer';

            return (
              <div
                key={eye}
                className={`rounded-2xl border-2 bg-white overflow-hidden ${
                  eyeRefer ? 'border-red-300' : 'border-slate-200'
                }`}
              >
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900">
                    {t(lang, eye === 'right' ? 'personRightEye' : 'personLeftEye')}
                  </span>
                  <span
                    className={`text-xs font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      eyeRefer
                        ? 'bg-red-100 text-red-800'
                        : eyeDecision === 'pass'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {eyeRefer
                      ? t(lang, 'refer')
                      : eyeDecision === 'pass'
                        ? t(lang, 'pass')
                        : t(lang, 'pending')}
                  </span>
                </div>
                <div className="divide-y divide-slate-200">
                  <SummaryRow
                    label={t(lang, 'resultPhotoLabel')}
                    value={formatEyePhotoText(eyeData)}
                    tone={
                      eyeData.photo?.label === 'cataract' ||
                      (eyeData.photo?.label === 'unsure' && eyeData.photoAttempts >= 2)
                        ? 'bad'
                        : eyeData.photo?.label === 'unsure'
                          ? 'warn'
                          : 'ok'
                    }
                  />
                  <SummaryRow
                    label={t(lang, 'resultVisionLabel')}
                    value={t(lang, eyeData.vision ?? 'pending')}
                    tone={eyeData.vision === 'refer' ? 'bad' : 'ok'}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Mandatory disclaimer */}
        <div className="rounded-2xl border-2 border-slate-300 bg-slate-100 p-4 text-sm text-slate-800">
          <p className="font-extrabold text-slate-900">{t(lang, 'disclaimer')}</p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            {t(lang, 'disclaimerDetail')}
          </p>
        </div>
      </div>

      {/* 1 Primary Action */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={onGenerateSlip}
          className="w-full min-h-16 px-6 rounded-2xl bg-brand text-white text-lg font-bold shadow-sm flex items-center justify-center gap-2.5 active:bg-brand-dark"
        >
          <FileText className="w-5 h-5" />
          <span>{t(lang, 'resultGenerateSlip')}</span>
        </button>
      </div>
    </section>
  );
}

function SummaryRow({ label, value, tone }) {
  const toneClass =
    tone === 'bad'
      ? 'text-red-800'
      : tone === 'warn'
        ? 'text-amber-800'
        : 'text-emerald-800';

  return (
    <div className="px-4 py-3 flex items-center justify-between gap-3">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <span className={`text-sm font-bold text-right ${toneClass}`}>{value}</span>
    </div>
  );
}
