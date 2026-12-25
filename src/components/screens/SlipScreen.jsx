import { useState } from 'react';
import {
  Download,
  Printer,
  RotateCcw,
  MapPin,
  CheckCircle2,
  FlaskConical,
} from 'lucide-react';
import { AudioButton } from '../AudioButton.jsx';
import { HOSPITALS } from '../../data/hospitals.js';
import { EYE_ORDER } from '../../state.js';
import {
  URGENT_FLAG_KEYS,
  evaluateScreening,
  computeIsFake,
} from '../../result.js';
import { downloadReferralSlip } from '../../utils/slipCanvas.js';
import { t } from '../../i18n.js';

export function SlipScreen({ state, onReset }) {
  const { lang, date, urgentFlags } = state;
  const [saveMessage, setSaveMessage] = useState(null);

  const evaluation = evaluateScreening(state);
  const isFake = computeIsFake(state);
  const activeUrgent = URGENT_FLAG_KEYS.filter((k) => urgentFlags[k]);

  const formattedDate = new Date(date).toLocaleString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  function formatEyePhotoText(eye) {
    if (evaluation.urgent && !eye.photo) return t(lang, 'slipSkippedUrgent');
    if (!eye.photo) return t(lang, 'photoNotTested');
    if (eye.photo.label === 'unsure' && eye.photoAttempts >= 2) {
      return t(lang, 'photoLabels.unsureFinal');
    }
    return t(lang, `photoLabels.${eye.photo.label}`);
  }

  function formatEyeVisionText(eye) {
    if (evaluation.urgent && eye.vision === null) return t(lang, 'slipSkipped');
    return t(lang, eye.vision ?? 'pending');
  }

  function handleSaveImage() {
    try {
      downloadReferralSlip(state, HOSPITALS);
      setSaveMessage({ ok: true, text: t(lang, 'slipSaved') });
    } catch {
      setSaveMessage({ ok: false, text: t(lang, 'slipSaveError') });
    }
  }

  return (
    <section className="flex flex-col flex-1 justify-between gap-5 p-5">
      <div className="flex flex-col gap-4">
        <div className="no-print">
          <AudioButton audioKey="slip_instructions" lang={lang} />
        </div>

        {/* Printable Referral Card — NO raw score numbers shown */}
        <article className="print-only-card rounded-2xl border-2 border-slate-900 bg-white overflow-hidden shadow-sm">
          <div className="bg-brand text-white px-5 py-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-xl font-extrabold">
                  {t(lang, 'appName')} — {t(lang, 'slipTitle')}
                </h1>
                <p className="text-xs text-teal-100 mt-1">
                  {t(lang, 'slipDate')}: {formattedDate}
                </p>
              </div>
              {isFake && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-300 text-amber-950 text-[10px] font-extrabold uppercase shrink-0">
                  <FlaskConical className="w-3 h-3" />
                  <span>DEMO</span>
                </span>
              )}
            </div>
          </div>

          <div
            className={`px-5 py-3 text-white font-extrabold text-sm ${
              evaluation.urgent
                ? 'bg-red-700'
                : evaluation.refer
                  ? 'bg-amber-600'
                  : 'bg-emerald-700'
            }`}
          >
            {evaluation.urgent
              ? t(lang, 'resultBannerUrgent')
              : evaluation.refer
                ? t(lang, 'resultBannerRefer')
                : t(lang, 'resultBannerNoRefer')}
          </div>

          <div className="p-5 flex flex-col gap-4">
            {/* Compact results */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 divide-y divide-slate-200 text-sm">
              <SlipRow
                label={t(lang, 'resultUrgentRow')}
                value={
                  activeUrgent.length > 0
                    ? activeUrgent.map((k) => t(lang, `urgentFlags.${k}.label`)).join(', ')
                    : t(lang, 'resultNone')
                }
                highlight={activeUrgent.length > 0}
              />

              {EYE_ORDER.map((eye) => {
                const eyeData = state[eye];
                const photoBad =
                  eyeData.photo?.label === 'cataract' ||
                  (eyeData.photo?.label === 'unsure' && eyeData.photoAttempts >= 2);
                const visionBad = eyeData.vision === 'refer';
                return (
                  <div key={eye} className="px-3.5 py-2.5 flex flex-col gap-1">
                    <p className="text-xs font-extrabold text-slate-900">
                      {t(lang, eye === 'right' ? 'personRightEye' : 'personLeftEye')}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">{t(lang, 'resultPhotoLabel')}</span>
                      <span className={`font-bold ${photoBad ? 'text-red-700' : 'text-slate-900'}`}>
                        {formatEyePhotoText(eyeData)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">{t(lang, 'resultVisionLabel')}</span>
                      <span className={`font-bold ${visionBad ? 'text-red-700' : 'text-slate-900'}`}>
                        {formatEyeVisionText(eyeData)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hospital / free camp directory */}
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-2">
                {t(lang, 'slipHospitalsTitle')}
              </h2>
              <div className="flex flex-col gap-2">
                {HOSPITALS.map((h) => (
                  <div key={h.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-brand text-sm flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{lang === 'ne' ? h.nameNe : h.nameEn}</span>
                      </p>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          h.confirmed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {t(
                          lang,
                          h.confirmed ? 'slipConfirmBadgeOk' : 'slipConfirmBadgePending'
                        )}
                      </span>
                    </div>
                    <p className="text-slate-700 mt-1">
                      {lang === 'ne' ? h.locationNe : h.locationEn}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {h.phone} • {h.hours}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mandatory Disclaimer */}
            <div className="rounded-xl border-2 border-slate-800 bg-slate-100 px-3.5 py-2.5 text-center">
              <p className="text-sm font-extrabold text-slate-900">
                {t(lang, 'disclaimer')}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {t(lang, 'slipNoNameNote')}
              </p>
            </div>
          </div>
        </article>

        {saveMessage && (
          <p
            className={`no-print text-center text-xs font-bold flex items-center justify-center gap-1.5 ${
              saveMessage.ok ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {saveMessage.ok && <CheckCircle2 className="w-4 h-4" />}
            <span>{saveMessage.text}</span>
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="no-print pt-1 pb-2 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleSaveImage}
          className="w-full min-h-16 px-6 rounded-2xl bg-brand text-white text-lg font-bold shadow-sm flex items-center justify-center gap-2.5 active:bg-brand-dark"
        >
          <Download className="w-5 h-5" />
          <span>{t(lang, 'slipSaveImage')}</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-12 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold flex items-center justify-center gap-1.5 active:bg-slate-100"
          >
            <Printer className="w-4 h-4" />
            <span>{t(lang, 'slipPrint')}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="min-h-12 px-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold flex items-center justify-center gap-1.5 active:bg-slate-100"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t(lang, 'slipNewScreening')}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function SlipRow({ label, value, highlight }) {
  return (
    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
      <span className="text-slate-600">{label}</span>
      <span className={`font-bold text-right ${highlight ? 'text-red-700' : 'text-slate-900'}`}>
        {value}
      </span>
    </div>
  );
}
