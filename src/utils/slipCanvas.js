import { evaluateScreening, computeIsFake } from '../result.js';

/**
 * Generates a high-contrast, offline-safe PNG referral slip using HTML5 <canvas>.
 * Zero external network calls or third-party font fetches.
 *
 * Rules followed:
 *   - Uses `evaluateScreening()` from `src/result.js` (no duplicated refer rules).
 *   - Does NOT display raw model score numbers to people (only advice).
 *   - Clearly labels Person's RIGHT and LEFT eyes (not screen sides).
 *   - Always prints "This is not a diagnosis."
 *   - Stamps "DEMO / FAKE DATA" whenever `isFake` is true.
 */
export function renderReferralSlipCanvas(state, hospitals = []) {
  const width = 900;
  const height = 1340;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const evaluation = evaluateScreening(state);
  const isFake = computeIsFake(state);
  const isNe = state.lang === 'ne';

  const brandColor = '#0F4C5C';
  const bannerBg = evaluation.urgent
    ? '#B91C1C'
    : evaluation.refer
      ? '#B45309'
      : '#047857';
  const bannerLight = evaluation.urgent
    ? '#FEE2E2'
    : evaluation.refer
      ? '#FEF3C7'
      : '#D1FAE5';
  const bannerText = evaluation.urgent
    ? isNe
      ? 'अति जरुरी: आजै आँखा अस्पताल जानुहोस्'
      : 'URGENT: Go to an eye hospital today'
    : evaluation.refer
      ? isNe
        ? 'आँखा अस्पतालमा रिफर गरिएको'
        : 'REFERRAL RECOMMENDED'
      : isNe
        ? 'आज रिफर आवश्यक देखिएन'
        : 'NO REFERRAL FLAGGED TODAY';

  const fontSans =
    'system-ui, -apple-system, "Segoe UI", "Noto Sans Devanagari", "Kohinoor Devanagari", Arial, sans-serif';

  // Background & border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Header bar
  ctx.fillStyle = brandColor;
  ctx.fillRect(20, 20, width - 40, 148);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 44px ${fontSans}`;
  ctx.fillText(isNe ? 'नेत्र जाँच — रिफरल पर्ची' : 'Netra Jaanch — Referral Slip', 56, 86);

  ctx.fillStyle = '#CCFBF1';
  ctx.font = `26px ${fontSans}`;
  ctx.fillText(`${isNe ? 'मिति' : 'Date'}: ${formatReadableDate(state.date)}`, 56, 134);

  if (isFake) {
    drawRoundedRect(ctx, width - 250, 52, 194, 52, 10, '#FCD34D');
    ctx.fillStyle = '#451A03';
    ctx.font = `bold 20px ${fontSans}`;
    ctx.textAlign = 'center';
    ctx.fillText(isNe ? 'डेमो डेटा' : 'DEMO / FAKE DATA', width - 153, 85);
    ctx.textAlign = 'left';
  }

  // Status Banner
  drawRoundedRect(ctx, 56, 204, width - 112, 102, 16, bannerBg);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 32px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(bannerText, width / 2, 266);
  ctx.textAlign = 'left';

  // Summary card
  drawRoundedRect(ctx, 56, 336, width - 112, 378, 16, '#F8FAFC', '#CBD5E1', 2);

  ctx.fillStyle = '#0F172A';
  ctx.font = `bold 28px ${fontSans}`;
  ctx.fillText(isNe ? 'जाँचको विवरण' : 'Screening Summary', 86, 386);

  const activeUrgent = Object.entries(state.urgentFlags)
    .filter(([, v]) => v)
    .map(([k]) => formatUrgentKey(k, isNe));

  // Urgent row
  ctx.fillStyle = '#475569';
  ctx.font = `23px ${fontSans}`;
  ctx.fillText(isNe ? 'गम्भीर लक्षण' : 'Urgent warning signs', 86, 434);
  ctx.fillStyle = activeUrgent.length > 0 ? '#B91C1C' : '#0F172A';
  ctx.font = `bold 23px ${fontSans}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    activeUrgent.length > 0 ? activeUrgent.join(', ') : isNe ? 'छैन' : 'None',
    width - 86,
    434
  );
  ctx.textAlign = 'left';

  // Per-eye blocks (RIGHT first, then LEFT — person's own eyes)
  let y = 472;
  ['right', 'left'].forEach((eyeKey) => {
    const eye = state[eyeKey];
    const title =
      eyeKey === 'right'
        ? isNe
          ? 'बिरामीको दायाँ आँखा'
          : "Person's RIGHT eye"
        : isNe
          ? 'बिरामीको बायाँ आँखा'
          : "Person's LEFT eye";

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(86, y);
    ctx.lineTo(width - 86, y);
    ctx.stroke();

    ctx.fillStyle = brandColor;
    ctx.font = `bold 24px ${fontSans}`;
    ctx.fillText(title, 86, y + 34);

    // Photo advice (NO numeric score!)
    const photoText = formatPhotoAdvice(eye, evaluation.urgent, isNe);
    const photoBad =
      eye.photo?.label === 'cataract' ||
      (eye.photo?.label === 'unsure' && (eye.photoAttempts ?? 0) >= 2);

    ctx.fillStyle = '#475569';
    ctx.font = `22px ${fontSans}`;
    ctx.fillText(isNe ? 'आँखाको फोटो' : 'Eye photo', 86, y + 68);
    ctx.fillStyle = photoBad ? '#B91C1C' : '#0F172A';
    ctx.font = `bold 22px ${fontSans}`;
    ctx.textAlign = 'right';
    ctx.fillText(photoText, width - 86, y + 68);
    ctx.textAlign = 'left';

    // Vision test
    const visionText = formatEyeVision(eye, evaluation.urgent, isNe);
    ctx.fillStyle = '#475569';
    ctx.font = `22px ${fontSans}`;
    ctx.fillText(isNe ? 'दृष्टि जाँच' : 'Vision test', 86, y + 100);
    ctx.fillStyle = eye.vision === 'refer' ? '#B91C1C' : '#0F172A';
    ctx.font = `bold 22px ${fontSans}`;
    ctx.textAlign = 'right';
    ctx.fillText(visionText, width - 86, y + 100);
    ctx.textAlign = 'left';

    y += 120;
  });

  // Where to go section
  ctx.fillStyle = '#0F172A';
  ctx.font = `bold 28px ${fontSans}`;
  ctx.fillText(isNe ? 'कहाँ जाने' : 'Where to go for an eye exam', 56, 766);

  let hy = 796;
  hospitals.slice(0, 3).forEach((hospital) => {
    drawRoundedRect(ctx, 56, hy, width - 112, 114, 14, '#FFFFFF', '#CBD5E1', 2);
    ctx.fillStyle = brandColor;
    ctx.font = `bold 24px ${fontSans}`;
    ctx.fillText(isNe ? hospital.nameNe : hospital.nameEn, 82, hy + 40);

    ctx.fillStyle = '#334155';
    ctx.font = `21px ${fontSans}`;
    ctx.fillText(isNe ? hospital.locationNe : hospital.locationEn, 82, hy + 74);

    ctx.fillStyle = '#64748B';
    ctx.font = `19px ${fontSans}`;
    ctx.fillText(
      `${hospital.phone}  •  ${hospital.hours}${hospital.confirmed ? '' : '  [Placeholder]'}`,
      82,
      hy + 101
    );
    hy += 130;
  });

  // Mandatory Disclaimer box
  drawRoundedRect(ctx, 56, 1196, width - 112, 86, 12, bannerLight, bannerBg, 2);
  ctx.fillStyle = '#0F172A';
  ctx.font = `bold 26px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isNe
      ? 'यो रोगको निदान होइन। (This is not a diagnosis.)'
      : 'This is not a diagnosis. Visit an eye doctor for a full exam.',
    width / 2,
    1248
  );
  ctx.textAlign = 'left';

  // Footer note
  ctx.fillStyle = '#64748B';
  ctx.font = `18px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isNe
      ? 'नाम बिना सुरक्षित पर्ची • Netra Jaanch (Offline Screening Tool)'
      : 'No patient name stored • Netra Jaanch (Offline Screening Tool)',
    width / 2,
    1308
  );
  ctx.textAlign = 'left';

  return canvas;
}

export function downloadReferralSlip(state, hospitals = []) {
  const canvas = renderReferralSlipCanvas(state, hospitals);
  const dataUrl = canvas.toDataURL('image/png');
  const datePart = (state.date || new Date().toISOString()).slice(0, 10);
  const link = document.createElement('a');
  link.download = `netra-jaanch-referral-${datePart}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function formatReadableDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso || '');
  }
}

function formatUrgentKey(key, isNe) {
  const mapEn = {
    pain: 'Pain',
    redness: 'Redness',
    injury: 'Injury',
    suddenVisionLoss: 'Sudden loss',
  };
  const mapNe = {
    pain: 'दुखाइ',
    redness: 'रातोपन',
    injury: 'चोट',
    suddenVisionLoss: 'एक्कासी कम देख्नु',
  };
  return (isNe ? mapNe : mapEn)[key] || key;
}

function formatPhotoAdvice(eye, isUrgent, isNe) {
  if (isUrgent && !eye.photo) return isNe ? 'छोडिएको (अति जरुरी)' : 'Skipped (urgent)';
  if (!eye.photo) return isNe ? 'जाँच बाँकी' : 'Not tested';
  if (eye.photo.label === 'clear') {
    return isNe ? 'स्पष्ट संकेत देखिएन' : 'No obvious cataract sign';
  }
  if (eye.photo.label === 'cataract') {
    return isNe ? 'मोतिबिन्दुको सम्भावना — रिफर' : 'Possible cataract — refer';
  }
  if (eye.photo.label === 'unsure') {
    return (eye.photoAttempts ?? 0) >= 2
      ? isNe
        ? 'दुई पटक अनिश्चित — रिफर'
        : 'Unsure twice — refer'
      : isNe
        ? 'अनिश्चित — फेरि जाँच'
        : 'Unsure — retake needed';
  }
  return String(eye.photo.label);
}

function formatEyeVision(eye, isUrgent, isNe) {
  if (isUrgent && eye.vision === null) return isNe ? 'छोडिएको' : 'Skipped';
  if (eye.vision === 'pass') return isNe ? 'पास' : 'Pass';
  if (eye.vision === 'refer') return isNe ? 'रिफर' : 'Refer';
  return isNe ? 'जाँच बाँकी' : 'Not tested';
}
