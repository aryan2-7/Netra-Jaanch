import { useState } from 'react';
import { TopBar } from '../TopBar.jsx';
import { HOSPITALS } from '../../data/hospitals.js';
import { EYE_ORDER } from '../../state.js';
import {
  URGENT_FLAG_KEYS,
  evaluateScreening,
  computeIsFake,
} from '../../result.js';
import { downloadReferralSlip } from '../../utils/slipCanvas.js';
import { t, toLocalDigits } from '../../i18n.js';

/**
 * Screen 10 — Printable Referral Slip.
 * Black on white, one-colour `full-name-black.svg` logo, NO green, NO ticks, NO score numbers.
 */
export function SlipScreen({ state, onBack }) {
  const { lang, date, urgentFlags } = state;
  const [saveMessage, setSaveMessage] = useState(null);

  const evaluation = evaluateScreening(state);
  const isFake = computeIsFake(state);
  const activeUrgent = URGENT_FLAG_KEYS.filter((k) => urgentFlags[k]);

  const dateObj = new Date(date);
  const formattedDate = toLocalDigits(
    dateObj.toLocaleDateString(lang === 'ne' ? 'en-GB' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }),
    lang
  );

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

  async function handleSaveImage() {
    try {
      await downloadReferralSlip(state, HOSPITALS);
      setSaveMessage({ ok: true, text: t(lang, 'slipSaved') });
    } catch {
      setSaveMessage({ ok: false, text: t(lang, 'slipSaveError') });
    }
  }

  const confirmedCount = HOSPITALS.filter((h) => h.confirmed).length;

  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      <TopBar
        lang={lang}
        title={t(lang, 'slipTitle')}
        audioKey="slip_instructions"
        showBack
        onBack={onBack}
      />

      {/* Crisp black-on-white printable slip card */}
      <article className="print-only-card flex-1 min-h-0 overflow-y-auto bg-white mx-5 my-1 px-4.5 py-4 text-black shadow-[0_0_0_1.5px_#DCC9C0] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 border-b-[3px] border-black pb-2.5">
          <img
            src="/full-name-black.svg"
            alt={t(lang, 'appName')}
            className="w-[140px] h-auto"
          />
          <span className="text-[17px] text-black text-right font-medium">
            {t(lang, 'slipDate')}: {formattedDate}
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-[23px] font-bold leading-snug text-black">
            {evaluation.urgent
              ? t(lang, 'resultBannerUrgent')
              : evaluation.refer
                ? t(lang, 'resultBannerRefer')
                : t(lang, 'resultBannerNoRefer')}
          </h1>
          {isFake && (
            <span className="text-[16px] font-bold border border-black px-2 py-0.5 shrink-0">
              {t(lang, 'fakeDataBadge')}
            </span>
          )}
        </div>

        <dl className="text-[18px] leading-[1.4] space-y-2.5 text-black">
          <div>
            <dt className="font-bold">{t(lang, 'resultUrgentRow')}</dt>
            <dd>
              {activeUrgent.length > 0
                ? activeUrgent.map((k) => t(lang, `urgentFlags.${k}.label`)).join(', ')
                : t(lang, 'resultNone')}
            </dd>
          </div>

          {EYE_ORDER.map((eye) => (
            <div key={eye}>
              <dt className="font-bold">
                {t(lang, eye === 'right' ? 'rightEyeShort' : 'leftEyeShort')}
              </dt>
              <dd>
                {t(lang, 'resultPhotoLabel')}: {formatEyePhotoText(state[eye])}
                <br />
                {t(lang, 'resultVisionLabel')}: {formatEyeVisionText(state[eye])}
              </dd>
            </div>
          ))}

          <div>
            <dt className="font-bold">{t(lang, 'slipHospitalLabel')}</dt>
            {confirmedCount === 0 ? (
              <dd>{t(lang, 'slipHospitalPending')}</dd>
            ) : (
              <dd className="space-y-1">
                {HOSPITALS.filter((h) => h.confirmed).map((h) => (
                  <p key={h.id}>
                    {lang === 'ne' ? h.nameNe : h.nameEn} — {h.phone}
                  </p>
                ))}
              </dd>
            )}
          </div>
        </dl>

        <div className="mt-auto pt-3 space-y-0.5">
          <p className="text-[19px] font-bold text-black">{t(lang, 'disclaimer')}</p>
          <p className="text-[16px] text-black">{t(lang, 'slipNoNameNote')}</p>
        </div>
      </article>

      {saveMessage && (
        <p className="no-print text-center text-[16px] font-semibold text-ink px-5 pt-1">
          {saveMessage.text}
        </p>
      )}

      {/* Side-by-side Print + Save buttons matching blueprint */}
      <div className="no-print grid grid-cols-2 gap-3 px-5 pt-2 pb-5 flex-none">
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[64px] px-2 rounded-[20px] bg-brand-light text-brand text-[20px] font-bold active:bg-brand active:text-white"
        >
          {t(lang, 'slipPrint')}
        </button>
        <button
          type="button"
          onClick={handleSaveImage}
          className="min-h-[64px] px-2 rounded-[20px] bg-brand text-white text-[20px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'slipSave')}
        </button>
      </div>
    </section>
  );
}
