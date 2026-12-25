import { slipContent } from './slipContent.js';

const WIDTH = 900;
const LEFT = 64;
const RIGHT = WIDTH - 64;
const FONT = '"Baloo 2", system-ui, -apple-system, "Noto Sans Devanagari", "Nirmala UI", sans-serif';

/**
 * Generates a clean black-on-white PNG referral slip. The words come from slipContent().
 * - Zero external network calls.
 * - One-colour logo (`/full-name-black.svg` when available, text fallback otherwise).
 * - NO green, NO ticks, NO raw numeric scores.
 */
export async function renderReferralSlipCanvas(state, hospitals = []) {
  const slip = slipContent(state, hospitals);
  const logo = await loadLocalImage('/full-name-black.svg');
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = 10;
  // The first round only measures: how long the slip gets depends on the words.
  canvas.height = drawSlip(canvas.getContext('2d'), slip, logo);
  drawSlip(canvas.getContext('2d'), slip, logo);
  return canvas;
}

/** Draws from top to bottom and returns the height it needs. */
function drawSlip(ctx, slip, logo) {
  const { height } = ctx.canvas;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, WIDTH - 56, height - 56);

  let y = 0;
  const line = (x1, x2, thick) => {
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  };
  const write = (font, text, step = 40, x = LEFT, width = RIGHT - LEFT) => {
    ctx.font = `${font} ${FONT}`;
    for (const words of wrapText(ctx, text, width)) {
      ctx.fillText(words, x, y);
      y += step;
    }
  };
  const heading = (text) => {
    y += 26;
    write('bold 30px', text, 42);
  };

  // Logo, date and time
  if (logo) {
    const logoW = 290;
    ctx.drawImage(logo, LEFT, 62, logoW, (logo.naturalHeight / logo.naturalWidth) * logoW || 88);
  } else {
    ctx.font = `bold 46px ${FONT}`;
    ctx.fillText('नेत्र जाँच', LEFT, 120);
  }
  ctx.textAlign = 'right';
  ctx.font = `28px ${FONT}`;
  ctx.fillText(slip.date, RIGHT, 100);
  ctx.fillText(slip.time, RIGHT, 140);
  ctx.textAlign = 'left';
  y = 174;
  line(LEFT, RIGHT, 5);

  y = 244;
  if (slip.fake) {
    ctx.lineWidth = 2.5;
    ctx.strokeRect(RIGHT - 166, 204, 166, 48);
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(slip.fake, RIGHT - 83, 236);
    ctx.textAlign = 'left';
  }
  write('bold 44px', slip.title, 54, LEFT, RIGHT - LEFT - (slip.fake ? 186 : 0));
  y -= 16;

  if (slip.why.text) {
    heading(slip.why.label);
    write('28px', slip.why.text);
  }

  heading(slip.questions.label);
  for (const { text, answer } of slip.questions.rows) {
    ctx.font = `bold 28px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(answer, RIGHT, y);
    ctx.textAlign = 'left';
    write('28px', text, 40, LEFT, RIGHT - LEFT - 100);
  }

  // Both eyes side by side
  const top = y;
  const half = (RIGHT - LEFT) / 2;
  let bottom = y;
  slip.eyes.forEach((eye, i) => {
    const x = LEFT + i * half;
    y = top + 26;
    write('bold 30px', eye.label, 42, x, half - 20);
    write('28px', eye.photo, 40, x, half - 20);
    write('28px', eye.vision, 40, x, half - 20);
    bottom = Math.max(bottom, y);
  });
  y = bottom;

  heading(slip.next.label);
  write('28px', slip.next.text);

  heading(slip.hospital.label);
  if (slip.hospital.list.length === 0) write('28px', slip.hospital.none);
  else {
    for (const h of slip.hospital.list) {
      write(h.or ? '600 28px' : 'bold 32px', `${h.or}${h.name}`);
      write('28px', h.place);
      y += 8;
    }
    write('24px', slip.hospital.note);
  }

  y += 8;
  line(LEFT, RIGHT, 3);
  y += 50;
  write('bold 34px', slip.disclaimer, 42);
  write('24px', slip.doctor, 36);
  return y + 34;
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

/** Canvas text does not wrap by itself, and some hospital names are long. */
function wrapText(ctx, text, maxWidth) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (ctx.measureText(longer).width <= maxWidth) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

function loadLocalImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
