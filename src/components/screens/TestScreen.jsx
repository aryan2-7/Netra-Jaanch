import { useState } from 'react';
import { TopBar } from '../TopBar.jsx';
import { GuidePicture } from '../GuidePicture.jsx';
import { EyePairIndicator } from '../EyePairIndicator.jsx';
import { QuickE } from '../../vision/quick-e.jsx';
import { MatchPhone } from '../../vision/match-phone.jsx';
import { load } from '../../vision/real-size.js';
import { areBothVisionsComplete } from '../../result.js';
import { t, toLocalDigits } from '../../i18n.js';

/**
 * Screens 6 (Before the vision test) & 7 (the quick vision test, src/vision/quick-e.jsx).
 * - Right eye FIRST, then Left eye (person's own eyes).
 * - Nepali letters that get smaller, or the E for people who do not know the letters.
 * - Stopping leaves that eye "not tested". The result of an eye is only 'pass' or 'refer'.
 */
export function TestScreen({ state, onVisionResult, onBack, onContinue }) {
  const { lang, useMockData } = state;
  const [activeEye, setActiveEye] = useState('right');
  const [mode, setMode] = useState('intro'); // 'intro' | 'active' | 'match'
  const [kind, setKind] = useState('letters'); // 'letters' | 'e'

  const stepTitle = `${t(lang, 'stepPrefix')} ${toLocalDigits(3, lang)}/${toLocalDigits(4, lang)}: ${t(lang, 'stepVisionLabel')}`;

  function finishEye(result, source) {
    onVisionResult(activeEye, result, source);
    setMode('intro');
    if (activeEye === 'right') setActiveEye('left');
    else onContinue();
  }

  function handleBack() {
    if (activeEye === 'left' && !areBothVisionsComplete(state)) {
      setActiveEye('right');
      return;
    }
    onBack();
  }

  const picture = <GuidePicture name="test" mirrored={activeEye === 'left'} letter={kind} />;

  if (mode === 'match') {
    return (
      <section className="flex flex-col flex-1 min-h-dvh bg-paper text-ink">
        <MatchPhone lang={lang} onDone={() => setMode('intro')} />
      </section>
    );
  }

  // Screen 7 — the test itself: white page, black letter, nothing else moves
  if (mode === 'active') {
    return (
      <section className="flex flex-col flex-1 min-h-dvh bg-white text-ink">
        <QuickE
          key={activeEye + kind}
          eye={activeEye}
          kind={kind}
          lang={lang}
          startNow
          picture={picture}
          onDone={(result) => {
            if (!result) setMode('intro');
            else finishEye(result.pass ? 'pass' : 'refer', useMockData ? 'mock' : 'real');
          }}
        />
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

      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-3 flex flex-col gap-3.5 [@media(max-height:700px)]:gap-2">
        <EyePairIndicator activeEye={activeEye} lang={lang} />

        <h1 className="text-[30px] leading-[1.25] font-bold text-ink">
          {t(lang, activeEye === 'right' ? 'testRightHeading' : 'testLeftHeading')}
        </h1>

        {picture}

        <p className="text-[21px] leading-[1.4] font-medium text-ink">
          {t(lang, activeEye === 'right' ? 'testCoverRightGuide' : 'testCoverLeftGuide')}
        </p>

        {activeEye === 'right' && (
          <div className="flex flex-col items-start text-[17px] font-bold text-brand">
            <button type="button" onClick={() => setKind(kind === 'e' ? 'letters' : 'e')} className="min-h-11 text-left underline underline-offset-4">
              {t(lang, kind === 'e' ? 'testUseLetters' : 'testUseE')}
            </button>
            <button type="button" onClick={() => setMode('match')} className="min-h-11 text-left underline underline-offset-4">
              {t(lang, load().matched ? 'testMatched' : 'testMatch')}
            </button>
          </div>
        )}

        {/* Compact demo shortcut so team can quickly test Pass/Refer without playing all trials */}
        {useMockData && (
          <div className="mt-auto pt-2 flex flex-col gap-2">
            <p className="text-[16px] font-semibold text-ink-soft">
              {t(lang, 'testMockQuickLabel')}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => finishEye('pass', 'mock')}
                className="min-h-12 rounded-xl border-2 border-brand bg-brand-light text-brand text-[18px] font-bold active:bg-brand active:text-white"
              >
                {t(lang, 'pass')}
              </button>
              <button
                type="button"
                onClick={() => finishEye('refer', 'mock')}
                className="min-h-12 rounded-xl border-2 border-ink bg-gold text-ink text-[18px] font-bold active:opacity-90"
              >
                {t(lang, 'refer')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Single primary bottom button */}
      <div className="sticky bottom-0 bg-paper px-5 pt-2 pb-5 flex-none">
        <button
          type="button"
          onClick={() => setMode('active')}
          className="w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'testStart')}
        </button>
      </div>
    </section>
  );
}
