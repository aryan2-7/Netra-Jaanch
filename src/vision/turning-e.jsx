/**
 * Turning E vision test for ONE eye.
 *
 *   <TurningE eye="right" lang="en" onDone={(result, answers) => ...} />
 *
 * `eye` is the person's own eye, not the side of the screen.
 * onDone gets { smallest, pass }, or null if the test was stopped.
 */
import { useEffect, useState } from 'react';  // useState remembers things, useEffect runs the timer
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';  // arrow pictures
import { getVisionResult, nextLevel, randomDirection } from './score.js';  // the rules
import { CARD_SHORT_SIDE_MM, loadPxPerMm, savePxPerMm } from './screen-size.js';  // the real size
import { TEXT } from './text.js';  // English and Nepali words

// SVG turns clockwise, and the E is drawn opening to the right.
const ROTATION = { right: 0, down: 90, left: 180, up: 270 };  // degrees to turn the E
const BLANK_MS = 400;  // 0.4 second gap between two Es
const CARD_BOX_PX = { min: 180, max: 420, start: 320 };  // limits of the card box, in pixels

// Style of the main button
const PRIMARY =
  'w-full min-h-16 px-6 rounded-2xl bg-brand text-white text-lg font-bold active:bg-brand-dark';
// Style of the other buttons
const SECONDARY =
  'w-full min-h-14 px-6 rounded-2xl border-2 border-slate-300 bg-white text-slate-900 text-base font-bold active:bg-slate-100';

// Draws one E at the given size and direction.
export function LetterE({ heightPx, direction = 'right' }) {
  return (
    <svg
      width={heightPx}  // real size, in pixels
      height={heightPx}
      viewBox="0 0 5 5"  // 5 x 5 grid
      data-direction={direction}  // only used for testing
      style={{ transform: `rotate(${ROTATION[direction]}deg)`, flexShrink: 0 }}  // turn the E, never squash it
      aria-hidden="true"  // screen readers skip it
    >
      {/* 5 x 5 grid: every bar and every gap is exactly 1 unit */}
      <path d="M0 0H5V1H1V2H5V3H1V4H5V5H0Z" fill="#000" />
    </svg>
  );
}

// The same layout for the card, distance and cover screens.
function Step({ title, children, actions }) {
  return (
    <section className="flex flex-col flex-1 justify-between gap-5 p-5">
      <div className="flex flex-col gap-4">
        {/* heading */}
        <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">{title}</h1>
        {/* the middle of the screen */}
        {children}
      </div>
      {/* buttons at the bottom */}
      <div className="flex flex-col gap-3 pb-2">{actions}</div>
    </section>
  );
}

// SCREEN 1: match the box to a bank card.
export function CardStep({ text, startPxPerMm, onSave }) {
  const [boxPx, setBoxPx] = useState(() =>  // current width of the box
    startPxPerMm ? Math.round(startPxPerMm * CARD_SHORT_SIDE_MM) : CARD_BOX_PX.start  // start from the saved size, or from 320
  );
  // Changes the width, but keeps it between 180 and 420.
  const change = (px) =>
    setBoxPx(Math.min(CARD_BOX_PX.max, Math.max(CARD_BOX_PX.min, px)));

  return (
    <Step
      title={text.cardTitle}
      actions={
        <button
          type="button"
          className={PRIMARY}
          onClick={() => onSave(boxPx / CARD_SHORT_SIDE_MM)}  // width / 54 = pixels in 1 mm
        >
          {text.cardSave}
        </button>
      }
    >
      {/* instructions */}
      <p className="text-base text-slate-700">{text.cardBody}</p>
      {/* Wider than the page padding, so a big box still fits on a small phone */}
      <div className="-mx-5 flex justify-center overflow-hidden">
        <div
          data-testid="card-box"
          style={{ width: boxPx, boxSizing: 'border-box', flexShrink: 0 }}  // the box is as wide as boxPx
          className="h-56 bg-brand flex items-center justify-center text-white font-bold"
        >
          ↔ {text.cardBox}
        </div>
      </div>
      <input
        type="range"  // the slider
        min={CARD_BOX_PX.min}
        max={CARD_BOX_PX.max}
        value={boxPx}
        onChange={(e) => change(Number(e.target.value))}  // moving the slider resizes the box
        aria-label={text.cardBox}
        className="w-full h-10 accent-brand"
      />
      <div className="grid grid-cols-2 gap-3">
        {/* 1 pixel narrower */}
        <button type="button" className={SECONDARY} onClick={() => change(boxPx - 1)}>
          − {text.cardSmaller}
        </button>
        {/* 1 pixel wider */}
        <button type="button" className={SECONDARY} onClick={() => change(boxPx + 1)}>
          + {text.cardBigger}
        </button>
      </div>
    </Step>
  );
}

// One arrow button.
function ArrowButton({ direction, label, Icon, place, onAnswer }) {
  return (
    <button
      type="button"
      onClick={() => onAnswer(direction)}  // sends its own direction as the answer
      className={`${place} min-h-14 rounded-2xl border-2 border-brand bg-white text-brand flex flex-col items-center justify-center font-bold active:bg-brand-light`}
    >
      {/* arrow picture */}
      <Icon className="w-7 h-7" aria-hidden="true" />
      {/* word under the arrow */}
      <span className="text-sm">{label}</span>
    </button>
  );
}

// SCREEN 4: show the E and take the answers.
function AnswerStep({ eye, text, pxPerMm, onDone }) {
  const [answers, setAnswers] = useState([]);  // all answers so far
  const [direction, setDirection] = useState(randomDirection);  // which way the E faces now
  const [blank, setBlank] = useState(false);  // true while the E is hidden
  const level = nextLevel(answers);  // size to show now, null when finished

  // Without a short gap, two Es in the same direction look like nothing
  // happened. It also stops a double tap from answering twice.
  useEffect(() => {
    if (!blank) return undefined;  // E is visible: nothing to do
    const timer = setTimeout(() => setBlank(false), BLANK_MS);  // show the E again after 0.4 s
    return () => clearTimeout(timer);  // cancel the timer if the screen closes
  }, [blank]);

  // Runs every time a button is tapped.
  function answer(given) {
    if (blank || !level) return;  // ignore double taps
    const all = [...answers, { level: level.name, shown: direction, given }];  // add this answer to the list
    setAnswers(all);  // remember it
    if (nextLevel(all) === null) {  // is this eye finished?
      onDone(getVisionResult(all), all);  // send the result out
      return;
    }
    setDirection(randomDirection());  // pick the next direction
    setBlank(true);  // hide the E for a moment
  }

  return (
    <section className="flex flex-col flex-1 justify-between gap-3 px-5 py-3">
      <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-700">
        {/* which eye, and a reminder to keep 40 cm */}
        <span>
          {eye === 'right' ? text.rightEye : text.leftEye} · {text.keepDistance}
        </span>
        <button
          type="button"
          onClick={() => onDone(null, answers)}  // Stop = null, never a pass
          className="min-h-11 px-4 rounded-xl border-2 border-slate-300 bg-white"
        >
          {text.stop}
        </button>
      </div>

      <div className="flex-1 min-h-24 rounded-2xl bg-white flex items-center justify-center">
        {/* the E, hidden during the gap. mm x pixels per mm = pixels */}
        {!blank && level && (
          <LetterE heightPx={level.heightMm * pxPerMm} direction={direction} />
        )}
      </div>

      <div className="flex flex-col gap-3">
        {/* the question */}
        <p className="text-center text-lg font-bold text-slate-900">{text.question}</p>
        {/* four arrows placed like a cross */}
        <div className="grid grid-cols-3 gap-2">
          <ArrowButton direction="up" label={text.up} Icon={ArrowUp} place="col-start-2" onAnswer={answer} />
          <ArrowButton direction="left" label={text.left} Icon={ArrowLeft} place="col-start-1 row-start-2" onAnswer={answer} />
          <ArrowButton direction="right" label={text.right} Icon={ArrowRight} place="col-start-3 row-start-2" onAnswer={answer} />
          <ArrowButton direction="down" label={text.down} Icon={ArrowDown} place="col-start-2 row-start-3" onAnswer={answer} />
        </div>
        {/* counts as a wrong answer */}
        <button type="button" className={SECONDARY} onClick={() => answer('cannot-see')}>
          {text.cannotSee}
        </button>
      </div>
    </section>
  );
}

// The manager: card, distance, cover one eye, then the test.
export function TurningE({ eye, lang = 'en', onDone }) {
  const text = TEXT[lang] ?? TEXT.en;  // chosen language, or English if missing
  const [pxPerMm, setPxPerMm] = useState(loadPxPerMm);  // saved size, or null the first time
  const [step, setStep] = useState(pxPerMm ? 'distance' : 'card');  // skip the card if already matched

  // SCREEN 1: match the card
  if (step === 'card') {
    return (
      <CardStep
        text={text}
        startPxPerMm={pxPerMm}
        onSave={(value) => {
          savePxPerMm(value);  // save it on the phone
          setPxPerMm(value);  // use it now
          setStep('distance');  // go to screen 2
        }}
      />
    );
  }

  // SCREEN 2: measure 40 cm with a string
  if (step === 'distance') {
    return (
      <Step
        title={text.distanceTitle}
        actions={
          <>
            {/* go to screen 3 */}
            <button type="button" className={PRIMARY} onClick={() => setStep('cover')}>
              {text.distanceNext}
            </button>
            {/* go back to the card */}
            <button type="button" className={SECONDARY} onClick={() => setStep('card')}>
              {text.cardAgain}
            </button>
          </>
        }
      >
        <p className="text-lg text-slate-700">{text.distanceBody}</p>
      </Step>
    );
  }

  // SCREEN 3: cover the other eye
  if (step === 'cover') {
    return (
      <Step
        title={eye === 'right' ? text.coverRight : text.coverLeft}
        actions={
          <button type="button" className={PRIMARY} onClick={() => setStep('answer')}>
            {text.start}
          </button>
        }
      >
        {/* which eye to cover */}
        <p className="text-xl font-bold text-slate-900">
          {eye === 'right' ? text.coverRightBody : text.coverLeftBody}
        </p>
        {/* tips for the helper */}
        <p className="text-lg text-slate-700">{text.coverHelper}</p>
      </Step>
    );
  }

  // SCREEN 4: the test itself
  return <AnswerStep eye={eye} text={text} pxPerMm={pxPerMm} onDone={onDone} />;
}
