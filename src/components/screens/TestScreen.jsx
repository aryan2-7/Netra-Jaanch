import { useState } from 'react';
import { TopBar } from '../TopBar.jsx';
import { GuidePicture } from '../GuidePicture.jsx';
import { EyePairIndicator } from '../EyePairIndicator.jsx';
import { QuickE } from '../../vision/quick-e.jsx';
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
  const [mode, setMode] = useState('intro'); // 'intro' | 'active'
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

  const picture = <GuidePicture name="test" cover={activeEye === 'right' ? 'left' : 'right'} letter={kind} />;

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

      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-3 flex flex-col gap-3 [@media(max-height:700px)]:gap-2">
        <EyePairIndicator activeEye={activeEye} lang={lang} selfView />

        <h1 className="text-center text-[30px] leading-[1.25] font-bold text-ink text-balance">
          {t(lang, activeEye === 'right' ? 'testRightHeading' : 'testLeftHeading')}
        </h1>

        {picture}

        <p className="text-center text-[20px] leading-[1.4] font-medium text-ink text-balance">
          {t(lang, activeEye === 'right' ? 'testCoverRightGuide' : 'testCoverLeftGuide')}
        </p>

        {activeEye === 'right' && (
          <button type="button" onClick={() => setKind(kind === 'e' ? 'letters' : 'e')} className="self-center min-h-11 text-[17px] font-bold text-brand underline underline-offset-4">
            {t(lang, kind === 'e' ? 'testUseLetters' : 'testUseE')}
          </button>
        )}

        {/* Demo Mode only: set the result without doing the test */}
        {useMockData && (
          <div className="mt-auto pt-1 flex items-center justify-center gap-2 text-[16px] font-bold">
            <span className="font-semibold text-ink-soft">{t(lang, 'testMockQuickLabel')}</span>
            <button type="button" onClick={() => finishEye('pass', 'mock')} className="min-h-11 px-4 rounded-xl border-2 border-brand bg-brand-light text-brand">
              {t(lang, 'pass')}
            </button>
            <button type="button" onClick={() => finishEye('refer', 'mock')} className="min-h-11 px-4 rounded-xl border-2 border-ink bg-gold text-ink">
              {t(lang, 'refer')}
            </button>
          </div>
        )}
      </div>

      {/* Single primary bottom button */}
      <div className="nj-foot">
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
