import { useState } from 'react';
import { TopBar } from '../TopBar.jsx';
import { URGENT_FLAG_KEYS } from '../../result.js';
import { t, toLocalDigits } from '../../i18n.js';

const QUESTION_PICTURES = {
  pain: '/pictures/q-pain.webp',
  redness: '/pictures/q-red.webp',
  injury: '/pictures/q-injury.webp',
  suddenVisionLoss: '/pictures/q-sudden.webp',
};

/**
 * Screen 2 — Safety questions, ONE question at a time (4 total).
 * Always asks all 4, then triggers `onComplete()` which opens "Go to hospital today"
 * if ANY answer was YES (छ).
 */
export function QuestionsScreen({ state, onSetFlag, onBackToStart, onComplete }) {
  const { lang, urgentFlags } = state;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // null | true | false
  const [answered, setAnswered] = useState({});
  const [dirClass, setDirClass] = useState('nj-next');

  const key = URGENT_FLAG_KEYS[index];
  const currentAnswer = Boolean(urgentFlags[key]);
  const hasPrevAnswer = key in answered;
  const title = `${t(lang, 'questionPrefix')} ${toLocalDigits(index + 1, lang)}/${toLocalDigits(URGENT_FLAG_KEYS.length, lang)}`;

  function handleBack() {
    if (index === 0) {
      onBackToStart();
      return;
    }
    setPicked(null);
    setDirClass('nj-back');
    setIndex((i) => i - 1);
  }

  function handleAnswer(value) {
    if (picked !== null) return;
    onSetFlag(key, value);
    setAnswered((prev) => ({ ...prev, [key]: value }));
    setPicked(value);

    // Blueprint: chosen answer fills blue for 300ms, then opens the next question.
    setTimeout(() => {
      setPicked(null);
      if (index + 1 >= URGENT_FLAG_KEYS.length) {
        onComplete();
      } else {
        setDirClass('nj-next');
        setIndex((i) => i + 1);
      }
    }, 300);
  }

  const isNoSelected = picked === false || (picked === null && hasPrevAnswer && !currentAnswer);
  const isYesSelected = picked === true || (picked === null && hasPrevAnswer && currentAnswer);

  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      <TopBar
        lang={lang}
        title={title}
        audioKey={`q_${key}`}
        showBack
        onBack={handleBack}
        showVessel
        vesselStep={1}
      />

      {/* Centered question card */}
      <div
        key={key}
        className={`${dirClass} flex-1 overflow-y-auto px-5 py-4 flex flex-col items-center justify-center text-center gap-4`}
      >
        <img
          src={QUESTION_PICTURES[key]}
          alt=""
          className="w-[196px] h-[164px] object-contain"
        />

        <h1 className="text-[30px] leading-[1.25] font-bold text-ink text-balance">
          {t(lang, `urgentFlags.${key}.question`)}
        </h1>

        <p className="text-[19px] leading-[1.45] text-ink-soft max-w-[30ch]">
          {t(lang, `urgentFlags.${key}.hint`)}
        </p>
      </div>

      {/* Fixed 104px छैन / छ buttons in the same place every time */}
      <div className="grid grid-cols-2 gap-3.5 px-5 pt-2 pb-6 flex-none">
        <button
          type="button"
          onClick={() => handleAnswer(false)}
          aria-pressed={picked === false}
          className={`h-[104px] rounded-[26px] border-[3px] border-brand text-[34px] font-bold grid place-items-center transition-colors ${
            picked === false || isNoSelected
              ? 'nj-picked bg-brand text-white'
              : 'bg-brand-light text-brand active:bg-brand active:text-white'
          }`}
        >
          {t(lang, 'no')}
        </button>

        <button
          type="button"
          onClick={() => handleAnswer(true)}
          aria-pressed={picked === true}
          className={`h-[104px] rounded-[26px] border-[3px] border-brand text-[34px] font-bold grid place-items-center transition-colors ${
            picked === true || isYesSelected
              ? 'nj-picked bg-brand text-white'
              : 'bg-brand-light text-brand active:bg-brand active:text-white'
          }`}
        >
          {t(lang, 'yes')}
        </button>
      </div>
    </section>
  );
}
