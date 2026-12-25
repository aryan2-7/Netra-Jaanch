import { evaluateScreening, computeIsFake } from '../result.js';
import { formatDate } from '../i18n.js';

/**
 * Generates a clean black-on-white PNG referral slip matching Blueprint Screen 10.
 * - Zero external network calls.
 * - One-colour logo (`/full-name-black.svg` when available, text fallback otherwise).
 * - NO green, NO ticks, NO raw numeric scores.
 * - Always prints "यो रोगको पुष्टि भने होइन।" / "This is not a diagnosis."
 */
export async function renderReferralSlipCanvas(state, hospitals = []) {
  const width = 900;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const evaluation = evaluateScreening(state);
  const isFake = computeIsFake(state);
  const isNe = state.lang === 'ne';
  const fontSans =
    '"Baloo 2", system-ui, -apple-system, "Noto Sans Devanagari", "Nirmala UI", sans-serif';

  // Pure white paper background with crisp black border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  // Header row: one-colour black logo + date
  const logoImg = await loadLocalImage('/full-name-black.svg');
  if (logoImg) {
    const logoW = 290;
    const logoH = (logoImg.naturalHeight / logoImg.naturalWidth) * logoW || 88;
    ctx.drawImage(logoImg, 64, 62, logoW, logoH);
  } else {
    ctx.fillStyle = '#000000';
    ctx.font = `bold 46px ${fontSans}`;
    ctx.fillText(isNe ? 'नेत्र जाँच' : 'Netra Jaanch', 64, 120);
  }

  const dateText = formatDate(state.date, state.lang);
  ctx.fillStyle = '#000000';
  ctx.font = `28px ${fontSans}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${isNe ? 'मिति' : 'Date'}: ${dateText}`, width - 64, 118);
  ctx.textAlign = 'left';

  // Heavy black divider under header
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 174);
  ctx.lineTo(width - 64, 174);
  ctx.stroke();

  // Status heading
  const heading = evaluation.urgent
    ? isNe
      ? 'आजै आँखा अस्पताल जानुहोस्'
      : 'Go to an eye hospital today'
    : evaluation.refer
      ? isNe
        ? 'अस्पताल जाँचका लागि रिफर'
        : 'Refer for an eye exam'
      : isNe
        ? 'आज रिफर आवश्यक देखिएन'
        : 'No referral needed today';

  ctx.fillStyle = '#000000';
  ctx.font = `bold 44px ${fontSans}`;
  ctx.fillText(heading, 64, 250);

  if (isFake) {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(width - 230, 210, 166, 48);
    ctx.font = `bold 22px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.fillText(isNe ? 'डेमो मान' : 'DEMO VALUE', width - 147, 242);
    ctx.textAlign = 'left';
  }

  // Details list (plain crisp black typography)
  let y = 330;

  // Urgent signs
  ctx.font = `bold 30px ${fontSans}`;
  ctx.fillText(isNe ? 'गम्भीर लक्षण' : 'Urgent signs', 64, y);
  y += 42;
  const activeUrgent = Object.entries(state.urgentFlags)
    .filter(([, v]) => v)
    .map(([k]) => formatUrgentKey(k, isNe));
  ctx.font = `28px ${fontSans}`;
  ctx.fillText(
    activeUrgent.length > 0 ? activeUrgent.join(', ') : isNe ? 'केही छैन' : 'None',
    64,
    y
  );

  // Per-eye details (RIGHT first, then LEFT)
  ['right', 'left'].forEach((eyeKey) => {
    const eye = state[eyeKey];
    y += 84;
    ctx.font = `bold 30px ${fontSans}`;
    ctx.fillText(
      eyeKey === 'right'
        ? isNe
          ? 'दायाँ आँखा'
          : 'Right eye'
        : isNe
          ? 'बायाँ आँखा'
          : 'Left eye',
      64,
      y
    );

    y += 42;
    ctx.font = `28px ${fontSans}`;
    ctx.fillText(
      `${isNe ? 'फोटो' : 'Photo'}: ${formatPhotoAdvice(eye, evaluation.urgent, isNe)}`,
      64,
      y
    );

    y += 40;
    ctx.fillText(
      `${isNe ? 'दृष्टि जाँच' : 'Vision test'}: ${formatEyeVision(eye, evaluation.urgent, isNe)}`,
      64,
      y
    );
  });

  // Hospital section
  y += 86;
  ctx.font = `bold 30px ${fontSans}`;
  ctx.fillText(isNe ? 'अस्पताल' : 'Hospital', 64, y);
  y += 44;
  ctx.font = `27px ${fontSans}`;
  const confirmed = hospitals.filter((h) => h.confirmed);
  if (confirmed.length === 0) {
    ctx.fillText(isNe ? 'पुष्टि हुन बाँकी' : 'To be confirmed', 64, y);
  } else {
    confirmed.slice(0, 3).forEach((h) => {
      ctx.fillText(`${isNe ? h.nameNe : h.nameEn} — ${h.phone}`, 64, y);
      y += 40;
    });
  }

  // Disclaimer at bottom
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, height - 154);
  ctx.lineTo(width - 64, height - 154);
  ctx.stroke();

  ctx.fillStyle = '#000000';
  ctx.font = `bold 34px ${fontSans}`;
  ctx.fillText(
    isNe ? 'यो रोगको पुष्टि भने होइन।' : 'This is not a diagnosis.',
    64,
    height - 98
  );

  ctx.font = `22px ${fontSans}`;
  ctx.fillText(
    isNe ? 'बिरामीको नाम एपमा सेभ हुँदैन।' : 'No patient name is stored.',
    64,
    height - 58
  );

  return canvas;
}

/** The slip as a PNG file, ready for saveSlip(). */
export async function makeSlipFile(state, hospitals = []) {
  const canvas = await renderReferralSlipCanvas(state, hospitals);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) throw new Error('could not make the slip picture');
  const datePart = (state.date || new Date().toISOString()).slice(0, 10);
  return new File([blob], `netra-jaanch-referral-${datePart}.png`, { type: 'image/png' });
}

// iPads say they are a Mac, but a Mac has no touch screen
const isApplePhone = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * Saves the slip on the phone. Works without internet.
 * iPhones do not save download links in an app opened from the home screen, so there we open the
 * share menu, which has "Save Image". Call this straight from the tap, or the iPhone refuses.
 * Returns 'saved', 'shared' or 'cancelled'.
 */
export async function saveSlip(file) {
  if (isApplePhone() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (err) {
      if (err.name === 'AbortError') return 'cancelled'; // they closed the menu
      throw err;
    }
  }
  const link = document.createElement('a');
  link.download = file.name;
  link.href = URL.createObjectURL(file);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return 'saved';
}

function loadLocalImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function formatUrgentKey(key, isNe) {
  const mapEn = {
    pain: 'Eye pain',
    suddenVisionLoss: 'Sudden vision loss',
  };
  const mapNe = {
    pain: 'आँखा दुख्नु',
    suddenVisionLoss: 'एक्कासी कम देख्नु',
  };
  return (isNe ? mapNe : mapEn)[key] || key;
}

function formatPhotoAdvice(eye, isUrgent, isNe) {
  if (isUrgent && !eye.photo) return isNe ? 'छोडिएको (अति जरुरी)' : 'Skipped (urgent)';
  if (!eye.photo) return isNe ? 'जाँच बाँकी' : 'Not tested';
  if (eye.photo.label === 'clear') return isNe ? 'स्पष्ट संकेत देखिएन' : 'No sign found';
  if (eye.photo.label === 'cataract') return isNe ? 'रिफर' : 'Refer';
  if (eye.photo.label === 'unsure') {
    return (eye.photoAttempts ?? 0) >= 2
      ? isNe
        ? 'रिफर'
        : 'Refer'
      : isNe
        ? 'अनिश्चित'
        : 'Unsure';
  }
  return String(eye.photo.label);
}

function formatEyeVision(eye, isUrgent, isNe) {
  if (isUrgent && eye.vision === null) return isNe ? 'छोडिएको' : 'Skipped';
  if (eye.vision === 'pass') return isNe ? 'पास' : 'Pass';
  if (eye.vision === 'refer') return isNe ? 'रिफर' : 'Refer';
  return isNe ? 'जाँच बाँकी' : 'Not tested';
}
