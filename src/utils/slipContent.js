import { evaluateScreening, computeIsFake, URGENT_FLAG_KEYS } from '../result.js';
import { formatDate, formatTime, t } from '../i18n.js';
import { hospitalText } from './nearestHospital.js';

const EYES = ['right', 'left']; // the person's own right eye first, as in the test

function photoText(eye, urgent, lang) {
  if (!eye.photo) return t(lang, urgent ? 'slipSkippedUrgent' : 'photoNotTested');
  if (eye.photo.label === 'unsure' && eye.photoAttempts >= 2) return t(lang, 'photoLabels.unsureFinal');
  return t(lang, `photoLabels.${eye.photo.label}`);
}

function visionText(eye, urgent, lang) {
  if (!eye.vision) return t(lang, urgent ? 'slipSkipped' : 'pending');
  return t(lang, eye.vision);
}

/** Why this person is sent. Uses the reasons from result.js, so it cannot disagree with the result. */
function whyText(evaluation, lang) {
  const and = ` ${t(lang, 'slipAnd')} `;
  if (evaluation.urgent) {
    const signs = evaluation.reasons.map((r) => t(lang, `urgentFlags.${r.split(':')[1]}.label`));
    // English labels start with a capital, which looks odd after "and"
    const text = signs.map((s, i) => (i ? s.toLowerCase() : s)).join(and);
    return `${text}${t(lang, 'slipEnd')} ${t(lang, 'slipWhySkipped')}`;
  }
  const found = Object.fromEntries(
    EYES.map((eye) => [
      eye,
      evaluation.reasons
        .filter((r) => r.startsWith(`${eye}:`))
        .map((r) => t(lang, `slipWhy.${r.slice(eye.length + 1).replace(':', '_')}`))
        .join(and),
    ])
  );
  const say = (name, what) => `${t(lang, name)}: ${what}${t(lang, 'slipEnd')}`;
  if (found.right && found.right === found.left) return say('slipBothEyes', found.right);
  return EYES.filter((eye) => found[eye])
    .map((eye) => say(`${eye}EyeShort`, found[eye]))
    .join(' ');
}

/** Every word on the slip. The screen and the saved picture both use this, so they always match. */
export function slipContent(state, hospitals = []) {
  const { lang } = state;
  const evaluation = evaluateScreening(state);
  const { urgent, refer } = evaluation;

  return {
    date: `${t(lang, 'slipDate')}: ${formatDate(state.date, lang)}`,
    time: `${t(lang, 'slipTime')}: ${formatTime(state.date, lang)}`,
    title: t(lang, urgent ? 'resultBannerUrgent' : refer ? 'resultBannerRefer' : 'resultBannerNoRefer'),
    fake: computeIsFake(state) ? t(lang, 'fakeDataBadge') : '',
    why: { label: t(lang, 'slipWhyLabel'), text: whyText(evaluation, lang) },
    questions: {
      label: t(lang, 'slipQuestionsLabel'),
      rows: URGENT_FLAG_KEYS.map((key) => ({
        key,
        text: t(lang, `urgentFlags.${key}.question`),
        answer: t(lang, state.urgentFlags[key] ? 'yes' : 'no'),
      })),
    },
    eyes: EYES.map((eye) => ({
      key: eye,
      label: t(lang, `${eye}EyeShort`),
      photo: `${t(lang, 'resultPhotoLabel')}: ${photoText(state[eye], urgent, lang)}`,
      vision: `${t(lang, 'resultVisionLabel')}: ${visionText(state[eye], urgent, lang)}`,
    })),
    next: {
      label: t(lang, 'slipNextLabel'),
      text: t(lang, urgent ? 'slipNextUrgent' : refer ? 'slipNextRefer' : 'resultGuidanceNoRefer'),
    },
    hospital: {
      label: t(lang, 'slipHospitalLabel'),
      list: hospitals.map((h, i) => {
        const { name, place, phone } = hospitalText(h, lang);
        return {
          key: h.id,
          or: i > 0 ? `${t(lang, 'slipHospitalOr')} ` : '',
          name,
          place: phone ? `${place} · ${t(lang, 'slipPhone')}: ${phone}` : place,
        };
      }),
      none: t(lang, 'slipHospitalAny'),
      note: t(lang, urgent ? 'slipHospitalFar' : 'slipHospitalHours'),
    },
    disclaimer: t(lang, 'disclaimer'),
    doctor: t(lang, 'slipDoctorNote'),
  };
}
