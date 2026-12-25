import { useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { TopBar } from '../TopBar.jsx';
import { EyePairIndicator } from '../EyePairIndicator.jsx';
import { runVisionTest } from '../../adapters/visionTest.js';
import { areBothVisionsComplete } from '../../result.js';
import { t, toLocalDigits } from '../../i18n.js';

const DIRS = ['right', 'down', 'left', 'up'];
const DIR_ROTATION = { right: 0, down: 90, left: 180, up: -90 };

/**
 * Screens 6 (Before the vision test) & 7 (Vision test — pure white, black E).
 * - Right eye FIRST, then Left eye (person's own eyes).
 * - The E appears instantly with ZERO transition/rotation animation so movement
 *   never gives away the answer.
 * - "देखिँदैन" (Cannot see) is always visible without scrolling.
 */
export function TestScreen({ state, onVisionResult, onBack, onContinue }) {
  const { lang, useMockData } = state;
  const [activeEye, setActiveEye] = useState('right');
  const [mode, setMode] = useState('intro'); // 'intro' | 'active'
  const [trialIndex, setTrialIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [blank, setBlank] = useState(false);

  const TOTAL_TRIALS = 4;
  const stepTitle = `${t(lang, 'stepPrefix')} ${toLocalDigits(3, lang)}/${toLocalDigits(4, lang)}: ${t(lang, 'stepVisionLabel')}`;
  const eyeShort = t(lang, activeEye === 'right' ? 'rightEyeShort' : 'leftEyeShort');

  // Deterministic pseudo-random direction sequence per eye + trial (no animation).
  const currentDir = useMemo(() => {
    const seed = (activeEye === 'right' ? 1 : 3) + trialIndex * 7;
    return DIRS[(seed + Math.floor(Math.random() * 4)) % 4];
  }, [activeEye, trialIndex]);

  async function finishEye(result) {
    const response = await runVisionTest(activeEye, {
      useMockData,
      mockResult: result,
    });
    const finalResult = response.result ?? result;
    const finalSource = response.source ?? (useMockData ? 'mock' : 'real');

    onVisionResult(activeEye, finalResult, finalSource);

    setTrialIndex(0);
    setCorrectCount(0);
    setBlank(false);

    if (activeEye === 'right') {
      setActiveEye('left');
      setMode('intro');
    } else {
      onContinue();
    }
  }

  function handleAnswer(chosenDir) {
    if (blank) return;
    const isCorrect = chosenDir === currentDir;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);

    if (chosenDir === 'cant_see') {
      // Any "cannot see" on the cut-off letter marks this eye for referral.
      finishEye('refer');
      return;
    }

    if (trialIndex + 1 >= TOTAL_TRIALS) {
      // Temporary cut-off pass rule (3/4 correct passes).
      finishEye(nextCorrect >= 3 ? 'pass' : 'refer');
      return;
    }

    // Brief blank between two Es (matches blueprint).
    setCorrectCount(nextCorrect);
    setBlank(true);
    setTimeout(() => {
      setTrialIndex((n) => n + 1);
      setBlank(false);
    }, 220);
  }

  function handleBack() {
    if (mode === 'active') {
      // Blueprint: Back stops the test and leaves that eye "not tested".
      setTrialIndex(0);
      setCorrectCount(0);
      setBlank(false);
      setMode('intro');
      return;
    }
    if (activeEye === 'left' && !areBothVisionsComplete(state)) {
      setActiveEye('right');
      return;
    }
    onBack();
  }

  // Screen 7 — Pure white Turning-E test (kept completely still, no transitions)
  if (mode === 'active') {
    return (
      <section className="flex flex-col flex-1 min-h-dvh bg-white text-ink">
        <TopBar
          lang={lang}
          title={eyeShort}
          audioKey="vision_test_intro"
          showBack
          onBack={handleBack}
        />

        {/* Pure white stage holding ONLY the black E */}
        <div className="flex-1 min-h-[160px] grid place-items-center bg-white">
          {!blank && (
            <svg
              width="36"
              height="36"
              viewBox="0 0 5 5"
              style={{ transform: `rotate(${DIR_ROTATION[currentDir]}deg)` }}
              aria-hidden="true"
            >
              <path d="M0 0h5v1H1v1h4v1H1v1h4v1H0z" fill="#000000" />
            </svg>
          )}
        </div>

        <p className="text-center font-bold text-[25px] text-ink px-5 pb-1 flex-none">
          {t(lang, 'testAskDirection')}
        </p>

        {/* Four 84x68 flag-blue arrow buttons */}
        <div
          className="grid gap-y-1.5 gap-x-3 justify-center px-5 pt-2 pb-3 flex-none"
          style={{
            gridTemplateAreas: '". a ." "b . c" ". d ."',
          }}
        >
          <button
            type="button"
            onClick={() => handleAnswer('up')}
            aria-label={t(lang, 'dirUp')}
            style={{ gridArea: 'a' }}
            className="w-[84px] h-[68px] rounded-[20px] bg-brand text-white grid place-items-center active:bg-brand-dark"
          >
            <ArrowUp className="w-11 h-11" strokeWidth={2.4} />
          </button>

          <button
            type="button"
            onClick={() => handleAnswer('left')}
            aria-label={t(lang, 'dirLeft')}
            style={{ gridArea: 'b' }}
            className="w-[84px] h-[68px] rounded-[20px] bg-brand text-white grid place-items-center active:bg-brand-dark"
          >
            <ArrowUp className="w-11 h-11 -rotate-90" strokeWidth={2.4} />
          </button>

          <button
            type="button"
            onClick={() => handleAnswer('right')}
            aria-label={t(lang, 'dirRight')}
            style={{ gridArea: 'c' }}
            className="w-[84px] h-[68px] rounded-[20px] bg-brand text-white grid place-items-center active:bg-brand-dark"
          >
            <ArrowUp className="w-11 h-11 rotate-90" strokeWidth={2.4} />
          </button>

          <button
            type="button"
            onClick={() => handleAnswer('down')}
            aria-label={t(lang, 'dirDown')}
            style={{ gridArea: 'd' }}
            className="w-[84px] h-[68px] rounded-[20px] bg-brand text-white grid place-items-center active:bg-brand-dark"
          >
            <ArrowUp className="w-11 h-11 rotate-180" strokeWidth={2.4} />
          </button>
        </div>

        {/* Always visible without scrolling */}
        <div className="px-5 pb-5 flex-none">
          <button
            type="button"
            onClick={() => handleAnswer('cant_see')}
            className="w-full min-h-[60px] rounded-[18px] bg-brand-light text-brand border-[2.5px] border-brand text-[22px] font-bold active:bg-brand active:text-white"
          >
            {t(lang, 'testCantSee')}
          </button>
        </div>
      </section>
    );
  }

  // Screen 6 — Before the vision test
  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      <TopBar
        lang={lang}
        title={stepTitle}
        audioKey="vision_test_intro"
        showBack
        onBack={handleBack}
        showVessel
        vesselStep={3}
      />

      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-3 flex flex-col gap-3.5">
        <EyePairIndicator activeEye={activeEye} lang={lang} />

        <h1 className="text-[30px] leading-[1.25] font-bold text-ink">
          {t(lang, activeEye === 'right' ? 'testRightHeading' : 'testLeftHeading')}
        </h1>

        <img
          src="/pictures/test-distance.webp"
          alt=""
          className="w-full max-w-[308px] h-auto self-center rounded-2xl object-contain"
        />

        <p className="text-[21px] leading-[1.4] font-medium text-ink">
          {t(lang, activeEye === 'right' ? 'testCoverRightGuide' : 'testCoverLeftGuide')}
        </p>

        {/* Compact demo shortcut so team can quickly test Pass/Refer without playing all trials */}
        {useMockData && (
          <div className="mt-auto pt-2 flex flex-col gap-2">
            <p className="text-[16px] font-semibold text-ink-soft">
              {t(lang, 'testMockQuickLabel')}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => finishEye('pass')}
                className="min-h-12 rounded-xl border-2 border-brand bg-brand-light text-brand text-[18px] font-bold active:bg-brand active:text-white"
              >
                {t(lang, 'pass')}
              </button>
              <button
                type="button"
                onClick={() => finishEye('refer')}
                className="min-h-12 rounded-xl border-2 border-ink bg-gold text-ink text-[18px] font-bold active:opacity-90"
              >
                {t(lang, 'refer')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Single primary bottom button */}
      <div className="px-5 pt-2 pb-5 flex-none">
        <button
          type="button"
          onClick={() => {
            setTrialIndex(0);
            setCorrectCount(0);
            setBlank(false);
            setMode('active');
          }}
          className="w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'testStart')}
        </button>
      </div>
    </section>
  );
}
