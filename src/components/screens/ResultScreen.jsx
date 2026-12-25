import { AlertTriangle, Info, OctagonAlert } from 'lucide-react';
import { TopBar } from '../TopBar.jsx';
import { EYE_ORDER } from '../../state.js';
import { evaluateScreening, computeIsFake } from '../../result.js';
import { t, toLocalDigits } from '../../i18n.js';

/**
 * Screens 8 (Result: refer) & 9 (Result: no referral).
 * Blueprint rules:
 *   - Shows immediately with NO animation, NO suspense, NO celebration.
 *   - Refer: dark ink text on Gold (#F4C05F) — NOT white on amber.
 *   - No referral: white top half with bottom ink border + info icon — NO green and NO tick!
 *   - Always shows "यो रोगको पुष्टि भने होइन।" / "This is not a diagnosis."
 *   - Never shows raw model score numbers to people.
 */
export function ResultScreen({ state, onBack, onGenerateSlip, onReset }) {
  const { lang } = state;
  const evaluation = evaluateScreening(state);
  const isFake = computeIsFake(state);
  const stepTitle = `${t(lang, 'stepPrefix')} ${toLocalDigits(4, lang)}/${toLocalDigits(4, lang)}: ${t(lang, 'stepResultLabel')}`;

  if (!evaluation.canShowResult) {
    return (
      <section className="flex flex-col flex-1 min-h-dvh bg-paper">
        <TopBar lang={lang} title={stepTitle} showBack onBack={onBack} />
        <div className="flex-1 px-5 py-6 flex flex-col justify-center gap-3">
          <AlertTriangle className="w-14 h-14 text-ink" strokeWidth={2} aria-hidden="true" />
          <h1 className="text-[28px] font-bold text-ink">{t(lang, 'resultIncompleteTitle')}</h1>
          <p className="text-[19px] text-ink-soft leading-relaxed">
            {t(lang, 'resultIncompleteBody')}
          </p>
        </div>
        <div className="nj-foot">
          <button
            type="button"
            onClick={onBack}
            className="w-full min-h-[64px] rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
          >
            {t(lang, 'back')}
          </button>
        </div>
      </section>
    );
  }

  const isRefer = evaluation.refer;
  const isUrgent = evaluation.urgent;

  function formatEyePhotoText(eye) {
    if (!eye.photo) return t(lang, 'photoNotTested');
    if (eye.photo.label === 'unsure' && eye.photoAttempts >= 2) {
      return t(lang, 'photoLabels.unsureFinal');
    }
    return t(lang, `photoLabels.${eye.photo.label}`);
  }

  const topHalfClass = isUrgent
    ? 'bg-urgent text-white'
    : isRefer
      ? 'bg-gold text-ink'
      : 'bg-white text-ink border-b-[3px] border-ink';

  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      {/* Top half: Answer banner (kept still, no animation) */}
      <div className={topHalfClass}>
        <TopBar
          lang={lang}
          title={stepTitle}
          audioKey={isRefer ? 'result_refer' : 'result_no_refer'}
          showBack
          onBack={onBack}
          inverted={isUrgent}
        />

        <div className="px-5 pt-1 pb-5 flex flex-col gap-2">
          {isUrgent ? (
            <OctagonAlert className="w-14 h-14 text-white" strokeWidth={2.2} aria-hidden="true" />
          ) : isRefer ? (
            <AlertTriangle className="w-14 h-14 text-ink" strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Info className="w-14 h-14 text-ink" strokeWidth={2.2} aria-hidden="true" />
          )}

          <h1
            className={`text-[33px] leading-[1.2] font-bold ${
              isUrgent ? 'text-white' : 'text-ink'
            }`}
          >
            {isUrgent
              ? t(lang, 'resultBannerUrgent')
              : isRefer
                ? t(lang, 'resultBannerRefer')
                : t(lang, 'resultBannerNoRefer')}
          </h1>

          <p
            className={`text-[19px] leading-[1.4] font-medium ${
              isUrgent ? 'text-white' : 'text-ink'
            }`}
          >
            {isUrgent
              ? t(lang, 'resultGuidanceUrgent')
              : isRefer
                ? t(lang, 'resultGuidanceRefer')
                : t(lang, 'resultGuidanceNoRefer')}
          </p>

          {isFake && (
            <span
              className={`self-start mt-1 px-3 py-1 rounded-full text-[16px] font-bold ${
                isUrgent
                  ? 'bg-white text-urgent'
                  : 'bg-ink text-paper'
              }`}
            >
              {t(lang, 'fakeDataBadge')}
            </span>
          )}
        </div>
      </div>

      {/* Bottom half: Per-eye details (NO green, NO tick, NO score numbers) */}
      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-3 flex flex-col gap-4">
        {EYE_ORDER.map((eye) => {
          const eyeData = state[eye];
          const photoFlagged =
            eyeData.photo?.label === 'cataract' ||
            (eyeData.photo?.label === 'unsure' && eyeData.photoAttempts >= 2);
          const visionFlagged = eyeData.vision === 'refer';

          return (
            <section key={eye}>
              <h2 className="text-[21px] font-bold text-ink leading-snug mb-1">
                {t(lang, eye === 'right' ? 'rightEyeShort' : 'leftEyeShort')}
              </h2>

              <div className="flex items-center justify-between gap-3 py-2 border-b-[1.5px] border-[#DCC9C0] text-[18px]">
                <span className="text-ink-soft">{t(lang, 'resultPhotoLabel')}</span>
                <b
                  className={`flex items-center gap-1.5 text-right ${
                    photoFlagged ? 'font-extrabold text-ink' : 'font-semibold text-ink'
                  }`}
                >
                  {photoFlagged && (
                    <AlertTriangle className="w-[22px] h-[22px] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  )}
                  <span>{formatEyePhotoText(eyeData)}</span>
                </b>
              </div>

              <div className="flex items-center justify-between gap-3 py-2 border-b-[1.5px] border-[#DCC9C0] text-[18px]">
                <span className="text-ink-soft">{t(lang, 'resultVisionLabel')}</span>
                <b
                  className={`flex items-center gap-1.5 text-right ${
                    visionFlagged ? 'font-extrabold text-ink' : 'font-semibold text-ink'
                  }`}
                >
                  {visionFlagged && (
                    <AlertTriangle className="w-[22px] h-[22px] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  )}
                  <span>{t(lang, eyeData.vision ?? 'pending')}</span>
                </b>
              </div>
            </section>
          );
        })}

      </div>

      {/* Single primary bottom action. The disclaimer stays with it, so it is on screen on every phone */}
      <div className="nj-foot">
        <p className="pb-2 text-[19px] font-bold text-ink">
          {t(lang, 'disclaimer')}
        </p>
        {isRefer ? (
          <button
            type="button"
            onClick={onGenerateSlip}
            className="w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
          >
            {t(lang, 'resultGenerateSlip')}
          </button>
        ) : (
          <button
            type="button"
            onClick={onReset}
            className="w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
          >
            {t(lang, 'reset')}
          </button>
        )}
      </div>
    </section>
  );
}
