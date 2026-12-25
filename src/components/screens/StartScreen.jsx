import { Lock } from 'lucide-react';
import { TopBar } from '../TopBar.jsx';
import { AudioButton } from '../AudioButton.jsx';
import { t } from '../../i18n.js';

/**
 * Screen 1 — Start (blueprint layout).
 * Only screen with decorative crimson & blue vessels in the hero background.
 */
export function StartScreen({ state, onStart, onToggleLang, onToggleMock }) {
  const { lang, useMockData } = state;

  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      <TopBar
        lang={lang}
        isStart
        onToggleLang={onToggleLang}
      />

      {/* Hero with blush background, vessels growing once, and stand-in lens illustration */}
      <div className="relative h-[280px] flex-none bg-blush grid place-items-center overflow-hidden">
        <svg
          className="ves absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 360 290"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <g stroke="#BE1440">
            <path className="l0" pathLength="1" d="M368 4C355.9 11 351.3 19.6 341.1 26.4" strokeWidth="7.5" />
            <path className="l1" pathLength="1" d="M341.1 26.4C333.4 34.9 331.1 42.2 324.3 49.6" strokeWidth="5.7" />
            <path className="l2" pathLength="1" d="M324.3 49.6C316.2 54.9 309.7 55.5 302.2 59.4" strokeWidth="4.3" />
            <path className="l3" pathLength="1" d="M302.2 59.4C294.5 61 289.4 59.3 282.5 59.9" strokeWidth="3.3" />
            <path className="l3" pathLength="1" d="M302.2 59.4C299.2 64.4 296.5 67 293.1 70.8" strokeWidth="2.4" />
            <path className="l2" pathLength="1" d="M324.3 49.6C322.7 56 321.9 60.1 319.9 65.6" strokeWidth="3.2" />
            <path className="l3" pathLength="1" d="M319.9 65.6C319.1 70.8 318.3 74.2 318.8 78.8" strokeWidth="2.4" />
            <path className="l1" pathLength="1" d="M341.1 26.4C330.7 27.3 324.2 28.9 315.1 29.4" strokeWidth="4.2" />
            <path className="l2" pathLength="1" d="M315.1 29.4C306.6 32.3 300.8 32.8 293.4 35.4" strokeWidth="3.2" />
            <path className="l3" pathLength="1" d="M293.4 35.4C285.7 35.9 281.1 37.8 274.5 39.3" strokeWidth="2.4" />
          </g>
          <g stroke="#003893">
            <path className="l0" pathLength="1" d="M-8 286C4.1 279 9.4 271.2 19.6 264.5" strokeWidth="7.5" />
            <path className="l1" pathLength="1" d="M19.6 264.5C28.7 255.5 36.4 251.9 43.4 243.2" strokeWidth="5.7" />
            <path className="l2" pathLength="1" d="M43.4 243.2C51.4 236.7 59.1 236.4 66 230.6" strokeWidth="4.3" />
            <path className="l3" pathLength="1" d="M66 230.6C71.5 223.1 78 221.2 83.2 215" strokeWidth="3.3" />
            <path className="l3" pathLength="1" d="M66 230.6C72 229.2 75.9 229.2 81.3 228.7" strokeWidth="2.4" />
            <path className="l2" pathLength="1" d="M43.4 243.2C45.3 235.9 46.3 231.1 49.6 225.4" strokeWidth="3.2" />
            <path className="l1" pathLength="1" d="M19.6 264.5C28.2 263.3 33.8 263.8 41.2 262.1" strokeWidth="4.2" />
            <path className="l2" pathLength="1" d="M41.2 262.1C48.6 261.9 53.1 260.4 59.6 259.9" strokeWidth="3.2" />
          </g>
        </svg>

        <img
          src="/pictures/start-lens.webp"
          alt=""
          className="relative z-10 w-[268px] h-[218px] object-contain"
        />
      </div>

      {/* Main copy & scrollable privacy details */}
      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-3 flex flex-col gap-3">
        <h1 className="text-[32px] leading-[1.2] font-bold text-ink text-balance">
          {t(lang, 'startTitle')}
        </h1>

        <p className="text-[19px] leading-[1.45] text-ink-soft">
          {t(lang, 'startBody')}
        </p>

        <div className="self-start">
          <AudioButton audioKey="start_intro" lang={lang} />
        </div>

        <div className="mt-auto pt-3 flex flex-col gap-2 text-[18px] leading-[1.4] text-ink">
          <p className="flex items-start gap-2.5 font-semibold">
            <Lock className="w-6 h-6 shrink-0 mt-0.5 text-ink" strokeWidth={2.2} />
            <span>{t(lang, 'consentShort')}</span>
          </p>
          <p className="text-[17px] text-ink-soft pl-8">{t(lang, 'consentExtra')}</p>
          <p className="text-[18px] font-bold text-ink pl-8">{t(lang, 'disclaimer')}</p>
        </div>

        {/* Subtle mode switch for development / demo testing */}
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={onToggleMock}
            className="min-h-10 px-3 rounded-full border border-ink/20 bg-white/80 text-[16px] font-semibold text-ink-soft"
            aria-pressed={useMockData}
          >
            {t(lang, useMockData ? 'mockOn' : 'mockOff')}
          </button>
        </div>
      </div>

      {/* Single primary bottom button */}
      <div className="px-5 pt-2 pb-5 flex-none">
        <button
          type="button"
          onClick={onStart}
          className="w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold active:bg-brand-dark"
        >
          {t(lang, 'startButton')}
        </button>
      </div>
    </section>
  );
}
